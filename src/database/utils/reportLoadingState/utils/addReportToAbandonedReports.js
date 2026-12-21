import {
  reportLoadingStateModel,
  abandonedReportPeriodsModel,
} from "../../../models/index.js";

var addReportToAbandonedReports = async (reportPeriod, session) => {
  var { userId, dateFrom, dateTo } = reportPeriod;

  var { _id } = await abandonedReportPeriodsModel.insertOne(
    { userId, dateFrom, dateTo },
    { session },
  );

  await reportLoadingStateModel.updateOne(
    { userId },
    { $push: { abandonedReports: _id } },
    { session },
  );
};

export default addReportToAbandonedReports;
