import dbUtils from "../../../database/utils/index.js";
import getRequiredReportPeriods from "../../../routes/index/utils/getRequiredReportPeriods.js";
import filteringOfRequiredPeriods from "../../../routes/index/utils/filteringOfRequiredPeriods.js";

var { getBasicReportsData } = dbUtils.reportModelUtils;
var {
  pushToReportsQueue,
  resetAbandonedReports,
  resetLoadedReportsCount,
  getUserReportLoadingState,
} = dbUtils.reportLoadingStateModelUtils;

var handleLongRangeReportLoading = async (data, session) => {
  var { userId, dateFrom, dateTo, needToLoadAllReports } = data;

  var { requiredReportPeriods } = getRequiredReportPeriods(
    dateFrom,
    dateTo,
    needToLoadAllReports,
  );

  var { basicReportData } = await getBasicReportsData(userId, session);

  var { reportLoadingState } = await getUserReportLoadingState(userId, session);

  var { filteredReportPeriods, abandonedReportsAddedToQueue } =
    filteringOfRequiredPeriods(
      reportLoadingState,
      requiredReportPeriods,
      basicReportData,
    );

  if (!filteredReportPeriods.length) {
    return { needToCallLoader: false };
  }

  if (abandonedReportsAddedToQueue) {
    await resetAbandonedReports(userId, session);
  }

  await pushToReportsQueue(userId, filteredReportPeriods, session);

  var { loadingInProgress, isReportLoadingIsStopped } = reportLoadingState;

  if (loadingInProgress || isReportLoadingIsStopped) {
    return { needToCallLoader: false };
  }

  await resetLoadedReportsCount(userId, session);

  return { needToCallLoader: true };
};

export default handleLongRangeReportLoading;
