import {
  reportLoadingStateModel,
  abandonedReportPeriodsModel,
} from "../../../models/index.js";

var resetAbandonedReports = async (userId, session) => {
  await abandonedReportPeriodsModel.deleteMany({ userId }, { session });

  await reportLoadingStateModel.updateOne(
    { userId },
    { $set: { abandonedReports: [] } },
    { session },
  );
};
export default resetAbandonedReports;
