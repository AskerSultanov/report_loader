import {
  reportLoadingStateModel,
  reportPeriodsQueueModel,
  abandonedReportPeriodsModel,
} from "../../../models/index.js";

var addAbandonedReportsToQueue = async (userId, session) => {
  var abandonedReports = await abandonedReportPeriodsModel.find(
    { userId },
    { _id: 1, __v: 0 },
    { session },
  );

  await abandonedReportPeriodsModel.deleteMany({ userId }, { session });
  
  await reportPeriodsQueueModel.insertMany(abandonedReports, { session });

  var abandonedReportsObjectIds = abandonedReports.map(({ _id }) => _id);

  await reportLoadingStateModel.updateOne(
    { userId },
    {
      $set: { abandonedReports: [] },
      $push: { reportsQueue: abandonedReportsObjectIds },
      $inc: {
        queueCapacity: abandonedReports.length,
      },
    },
    {
      session,
    },
  );
};

export default addAbandonedReportsToQueue;
