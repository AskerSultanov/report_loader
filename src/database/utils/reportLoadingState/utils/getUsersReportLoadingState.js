import { reportLoadingStateModel } from "../../../models/index.js";

var requredFields = {
  _id: 0,
  userId: 1,
  reportsQueue: 1,
  abandonedReports: 1,
  loadingInProgress: 1,
  freshReportPeriodIndex: 1,
  isReportLoadingIsStopped: 1,
  emptyReportPeriodsIndexes: 1,
  lastReportRequestTimestamp: 1,
};

var getUsersReportLoadingState = async () => {
  var usersReportLoadingState = await reportLoadingStateModel.find(
    { queueCapacity: { $gt: 0 } },
    { ...requredFields },
  );

  return { usersReportLoadingState };
};

export default getUsersReportLoadingState;
