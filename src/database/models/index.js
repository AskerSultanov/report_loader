import { dbClient } from "../index.js";
import skuSchema from "../schemas/skus.js";
import usersSchema from "../schemas/users.js";
import goodsSchema from "../schemas/goods.js";
import tokenSchema from "../schemas/token.js";
import taxSettingSchema from "../schemas/taxSetting.js";
import basicReportDataSchema from "../schemas/basicReportData.js";
import reportLoadingStateSchema from "../schemas/reportLoadingState.js";

import lastLoadedReportSchema from "../schemas/lastLoadedReport.js";
import emptyReportPeriodsItemSchema from "../schemas/emptyReportPeriods.js";
import reportPeriodsQueueItemSchema from "../schemas/reportPeriodsQueue.js";
import abandonedPeriodsItemSchema from "../schemas/abandonedReportPeriods.js";

var skuModel = dbClient.model("Sku", skuSchema);
var userModel = dbClient.model("User", usersSchema);
var goodsModel = dbClient.model("Goods", goodsSchema);
var tokenModel = dbClient.model("Token", tokenSchema);
var taxSettingModel = dbClient.model("Tax_setting", taxSettingSchema);

var basicReportDataModel = dbClient.model(
  "Basic_reports_data",
  basicReportDataSchema,
  "basic_reports_data",
);

var reportPeriodsQueueModel = dbClient.model(
  "Report_periods_queue",
  reportPeriodsQueueItemSchema,
);

var abandonedReportPeriodsModel = dbClient.model(
  "Abandoned_report_period",
  abandonedPeriodsItemSchema,
);

var emptyReportPeriodsModel = dbClient.model(
  "Empty_report_period",
  emptyReportPeriodsItemSchema,
);

var lastLoadedReportsModel = dbClient.model(
  "Last_loaded_report",
  lastLoadedReportSchema,
);

var reportLoadingStateModel = dbClient.model(
  "Report_Loading_State",
  reportLoadingStateSchema,
);

export {
  skuModel,
  userModel,
  goodsModel,
  tokenModel,
  taxSettingModel,
  basicReportDataModel,
  reportLoadingStateModel,
  lastLoadedReportsModel,
  emptyReportPeriodsModel,
  reportPeriodsQueueModel,
  abandonedReportPeriodsModel,
};
