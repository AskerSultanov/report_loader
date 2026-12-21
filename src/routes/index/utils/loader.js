import parseJwt from "./parseJwt.js";
import checkTokenExpiry from "./checkTokenExpiry.js";
import { dbClient } from "../../../database/index.js";
import dbUtils from "../../../database/utils/index.js";
import reportsProcessing from "./reportsProcessing.js";
import { logger, errorLogger } from "../../../logger.js";
import { WBAPIError } from "../../../customError/index.js";
import isLastRequestTooRecent from "./isLastRequestTooRecent.js";

var MAX_FAILED_ATTEMPTS = 3;
var FIVE_MIN_IN_MS = 300_000;
var NEXT_REPORT_DELAY_MS = 10_000;

var nextReportDelay = async (delayMs) => {
  return new Promise((res) =>
    delayMs ? setTimeout(res, delayMs) : setTimeout(res, NEXT_REPORT_DELAY_MS),
  );
};

var sessionOptions = { willRetryWrite: false, maxTimeMs: FIVE_MIN_IN_MS };

var {
  updateLastLoadedReport,
  getNextReportsQueueItem,
  setLoadingProgressStatus,
  returnReportPeriodToQueue,
  addReportToAbandonedReports,
  addReportToEmptyReportPeriods,
  updateReportLoadingStoppedStatus,
} = dbUtils.reportLoadingStateModelUtils;

var { getWBToken } = dbUtils.wbTokenModelUtils;

var loader = async (userId) => {
  var stopReason = "";
  var queueIsEmpty = false;
  var tokenIsExpired = false;
  var isTokenMissing = false;
  var isFirstIterationOfLoop = true;

  while (true) {
    var dateFrom;
    var dateTo;
    var loadingStatus;

    var session;

    try {
      session = await dbClient.startSession();

      console.log({ sessionID: session.id });

      await session.withTransaction(async () => {
        if (isFirstIterationOfLoop) {
          isFirstIterationOfLoop = false;

          loadingStatus = "loading";
          logger.info({ userId, loadingStatus });

          await setLoadingProgressStatus(userId, loadingStatus, session);
        }

        var { token } = await getWBToken(userId, session);

        if (!token) {
          isTokenMissing = true;
          stopReason = "isTokenMissing";

          await updateReportLoadingStoppedStatus(userId, stopReason, session);
        } else {
          var tokenPayload = parseJwt(token);
          tokenIsExpired = checkTokenExpiry(tokenPayload).isExpired;

          if (tokenIsExpired) {
            stopReason = "tokenIsExpired";

            await updateReportLoadingStoppedStatus(userId, stopReason, session);
          } else {
            var {
              reportPeriod,
              queueLength,
              loadingInProgress,
              lastReportRequestTimestamp,
            } = await getNextReportsQueueItem(userId, session);

            if (!reportPeriod || !loadingInProgress) {
              queueIsEmpty = true;
            } else {
              if (queueLength === 1) {
                queueIsEmpty = true;
              }

              try {
                var { needToDelay, delayInMs } = isLastRequestTooRecent(
                  lastReportRequestTimestamp,
                  NEXT_REPORT_DELAY_MS,
                );

                throw new Error("A");

                if (needToDelay) {
                  await nextReportDelay(delayInMs);
                }

                dateFrom = reportPeriod.dateFrom;
                dateTo = reportPeriod.dateTo;

                var { loadedReport, reportIsEmpty } = await reportsProcessing(
                  reportPeriod,
                  token,
                  session,
                );

                if (reportIsEmpty) {
                  var emptyPeriod = { userId, dateFrom, dateTo };

                  await addReportToEmptyReportPeriods(emptyPeriod, session);
                } else {
                  await updateLastLoadedReport(loadedReport, session);
                }
              } catch (err) {
                reportPeriod.failedCount = 3;

                errorLogger.info({ userId, err });

                if (err instanceof WBAPIError) {
                  queueIsEmpty = false;

                  await returnReportPeriodToQueue(reportPeriod, session);
                } else {
                  if (reportPeriod.failedCount >= MAX_FAILED_ATTEMPTS) {
                    await addReportToAbandonedReports(reportPeriod, session);
                  } else {
                    queueIsEmpty = false;
                    reportPeriod.failedCount += 1;

                    await returnReportPeriodToQueue(reportPeriod, session);
                  }
                }
              }
            }
          }
        }

        if (queueIsEmpty) {
          loadingStatus = "completed";

          await setLoadingProgressStatus(userId, loadingStatus, session);
        }
      }, sessionOptions);
    } catch (err) {
      errorLogger.info({ userId, err });

      if (err.name.startsWith("Mongo")) {
        break;
      }
    } finally {
      try {
        await session?.endSession();
      } catch (err) {
        logger.error({ userId, err });
      }
    }

    if (queueIsEmpty || isTokenMissing || tokenIsExpired) {
      logger.info({
        userId,
        loadingStatus,
        queueIsEmpty,
        isTokenMissing,
        tokenIsExpired,
      });

      break;
    }

    await nextReportDelay();
  }
};

export default loader;
