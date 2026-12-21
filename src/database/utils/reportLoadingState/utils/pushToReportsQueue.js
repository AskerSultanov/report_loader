import {
  reportLoadingStateModel,
  reportPeriodsQueueModel,
} from "../../../models/index.js";

var pushToReportsQueue = async (userId, periods, session) => {
  periods.forEach((item) => (item.userId = userId));

  var savedReportPeriods = await reportPeriodsQueueModel.insertMany(periods, {
    session,
  });

  var objectIds = savedReportPeriods.map(({ _id }) => _id);

  await reportLoadingStateModel.updateOne(
    { userId },
    {
      $push: { reportsQueue: objectIds },
      $inc: { queueCapacity: periods.length },
    },
    { session },
  );
};

export default pushToReportsQueue;
