import {
  reportLoadingStateModel,
  reportPeriodsQueueModel,
} from "../../../models/index.js";

var getNextReportsQueueItem = async (userId, session) => {
  var reportPeriod = await reportPeriodsQueueModel.findOneAndDelete(
    { userId },
    { returnDocument: "before", session },
  );

  if (reportPeriod) {
    var reportLoadingState = await reportLoadingStateModel.findOneAndUpdate(
      { userId },
      { $pull: { reportsQueue: reportPeriod._id } },
      { session },
    );

    var { reportsQueue, loadingInProgress, lastReportRequestTimestamp } =
      reportLoadingState;

    var { dateFrom, dateTo, failedCount } = reportPeriod;
    var sanitazedReportPeriod = { userId, dateFrom, dateTo, failedCount };

    return {
      loadingInProgress,
      lastReportRequestTimestamp,
      queueLength: reportsQueue.length,
      reportPeriod: sanitazedReportPeriod,
    };
  }

  return {
    reportPeriod,
    queueLength: 0,
    loadingInProgress: false,
    lastReportRequestTimestamp: 0,
  };
};

export default getNextReportsQueueItem;
