import loader from "../utils/loader.js";
import { errorLogger } from "../../../logger.js";
import { dbClient } from "../../../database/index.js";
import dbUtils from "../../../database/utils/index.js";
import reportPeriods from "../../../dateUtils/reportPeriods.js";
import filteringOfRequiredPeriods from "../utils/filteringOfRequiredPeriods.js";
import { getLastMondayFromCurrentMonth } from "../../../dateUtils/getLastMondayFromCurrentMonth.js";

var { getBasicReportsData } = dbUtils.reportModelUtils;
var {
  pushToReportsQueue,
  resetAbandonedReports,
  resetLoadedReportsCount,
  getUserReportLoadingState,
} = dbUtils.reportLoadingStateModelUtils;

var loadReports = async (req, res, next) => {
  res.sendStatus(202);

  var { userId, dateFrom, dateTo, needToLoadAllReports } = req.body;

  var dateFromIndex;
  var dateToIndex;

  if (needToLoadAllReports) {
    dateFromIndex = 0;

    var { lastMonday } = getLastMondayFromCurrentMonth();
    dateToIndex = reportPeriods.findIndex(
      (date) => date.dateFrom === lastMonday,
    );
  } else {
    dateFromIndex = reportPeriods.findIndex(
      (date) => date.dateFrom === dateFrom,
    );

    if (dateFromIndex < 0) {
      dateFromIndex = 0;
    }

    dateToIndex = reportPeriods.findIndex((date) => date.dateTo === dateTo);

    if (dateToIndex < 0) {
      var { lastMonday } = getLastMondayFromCurrentMonth();

      dateToIndex = reportPeriods.findIndex(
        (date) => date.dateFrom === lastMonday,
      );
      if (lastMonday > dateTo) {
        dateToIndex -= 1;
      }
    }
  }

  var requiredPeriods = reportPeriods.slice(dateFromIndex, dateToIndex + 1);

  var session = await dbClient.startSession();

  try {
    var { needToCallLoader } = await session.withTransaction(async () => {
      var { basicReportData } = await getBasicReportsData(userId, session);

      var { reportLoadingState } = await getUserReportLoadingState(
        userId,
        session,
      );

      var { filteredPeriods, abandonedReportsAddedToQueue } =
        filteringOfRequiredPeriods(
          reportLoadingState,
          requiredPeriods,
          basicReportData,
        );

      if (!filteredPeriods.length) {
        return { needToCallLoader: false };
      }

      if (abandonedReportsAddedToQueue) {
        await resetAbandonedReports(userId, session);
      }

      await pushToReportsQueue(userId, filteredPeriods, session);

      var { loadingInProgress, isReportLoadingIsStopped } = reportLoadingState;

      if (isReportLoadingIsStopped || loadingInProgress) {
        return { needToCallLoader: false };
      }

      await resetLoadedReportsCount(userId, session);

      return { needToCallLoader: true };
    });

    if (needToCallLoader) {
      loader(userId);
    }
  } catch (err) {
    errorLogger.info({ userId, err });
  } finally {
    if (session && session?.inTransaction()) {
      await session?.endSession();
    }
  }
};

export default loadReports;
