import {
  reportLoadingStateModel,
  emptyReportPeriodsModel,
} from "../../../models/index.js";

var addReportToEmptyReportPeriods = async (emptyPeriod, session) => {
  var { _id } = await emptyReportPeriodsModel.insertOne(emptyPeriod, {
    session,
  });

  await reportLoadingStateModel.updateOne(
    { userId: emptyPeriod.userId },
    { $push: { emptyReportPeriods: _id } },
    { session },
  );
};

export default addReportToEmptyReportPeriods;
