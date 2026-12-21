import { WBAPIError } from "../../../../../customError/index.js";
import createPaidStorageReportTask from "./createPaidStorageReportTask.js";
import getAdvertisingCostsReportFromWBAPI from "./getAdvertisingCostsReportFromWBAPI.js";
import getWeeklyFinancialReportFromWBAPI from "./getWeeklyFinancialReportFromWBAPI.js";
import checkPaidStorageReportCreationStatus from "./checkPaidStorageReportCreationStatus.js";
import getPaidStorageReportByTaskIdFromWBAPI from "./getPaidStorageReportByTaskIdFromWBAPI.js";

import reports from "./reports.js";

var count = 0;

var getReports = async (reportPeriod, token) => {
  var reportIsEmpty = false;
  var { userId, dateFrom, dateTo } = reportPeriod;

  // var { taskId } = await createPaidStorageReportTask(
  //   dateFrom,
  //   dateTo,
  //   token,
  //   userId,
  // );
  // var { statusIsDone } = await checkPaidStorageReportCreationStatus(
  //   taskId,
  //   token,
  //   userId,
  // );

  // if (!statusIsDone) {
  //   throw new WBAPIError(
  //     userId,
  //     304,
  //     "can not create paid storage report task",
  //   );
  // }

  // var [weeklyFinancialReport, paidStorageReport, advertisingReport] =
  //   await Promise.all([
  //     getWeeklyFinancialReportFromWBAPI(dateFrom, dateTo, token, userId),
  //     getPaidStorageReportByTaskIdFromWBAPI(taskId, token, userId),
  //     getAdvertisingCostsReportFromWBAPI(dateFrom, dateTo, token, userId),
  //   ]);

  // if (
  //   [weeklyFinancialReport, paidStorageReport, advertisingReport].every(
  //     (i) => !i.length,
  //   )
  // ) {
  //   reportIsEmpty = true;
  // }

  // var reports = { weeklyFinancialReport, paidStorageReport, advertisingReport };

  reports.weeklyFinancialReport[0].reportId = Math.random();
  reports.weeklyFinancialReport.forEach((item) => {
    item.dateFrom = dateFrom;
    item.dateTo = dateTo;
    item.saleDt = dateFrom;
  });

  count++;

  return { reports, reportIsEmpty };
};

export default getReports;
