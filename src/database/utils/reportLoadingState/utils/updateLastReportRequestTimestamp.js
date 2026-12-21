import { reportLoadingStateModel } from "../../../models/index.js";

var updateLastReportRequestTimestamp = async (userId, session) => {
  var lastReportRequestTimestamp = new Date();

  var { lastReportRequestTimestamp } = await reportLoadingStateModel.updateOne(
    { userId },
    { $set: { lastReportRequestTimestamp } },
    { session },
  );
  return { lastReportRequestTimestamp };
};

export default updateLastReportRequestTimestamp;
