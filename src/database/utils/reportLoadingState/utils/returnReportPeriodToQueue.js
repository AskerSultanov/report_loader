import {
  reportLoadingStateModel,
  reportPeriodsQueueModel,
} from "../../../models/index.js";

var returnReportPeriodToQueue = async (reportPeriod, session) => {
  var { _id } = await reportPeriodsQueueModel.insertOne(reportPeriod, {
    session,
  });

  await reportLoadingStateModel.updateOne(
    { userId: reportPeriod.userId },
    { $push: { reportsQueue: _id } },
    { session },
  );
};

export default returnReportPeriodToQueue;
