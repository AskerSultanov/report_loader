import { reportLoadingStateModel } from "../../../models/index.js";

var getUserReportLoadingState = async (userId, session) => {
  var sessionOptions = session ? { session: session } : {};

  var reportLoadingState = await reportLoadingStateModel
    .findOne({ userId }, {}, { ...sessionOptions })
    .populate("reportsQueue")
    .populate("abandonedReports")
    .populate("emptyReportPeriods");

  return { reportLoadingState };
};

export default getUserReportLoadingState;
