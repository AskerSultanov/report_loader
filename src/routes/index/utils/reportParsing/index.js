import parseSku from "./parseSku.js";
import calc from "../calcServices/index.js";
import getSkuByYear from "./getSkuByYear.js";
import truncateSkuNums from "./truncateSkuNums.js";
import parsePaidStorageReport from "./parsePaidStorageReport.js";
import recalculateSkuAndTaxSettings from "./recalculateSkuAndTaxSettings.js";
import getPaidStorageReportByYear from "./getPaidStorageReportByYear.js";
import getAdvertisingReportByYear from "./getAdvertisingReportByYear.js";
import getWeeklyFinancialReportByYear from "./getWeeklyFinancialReportByYear.js";
import getSkuNamesFromWeeklyFinancialReport from "./getSkuNamesFromWeeklyFinancialReport.js";

var processReportSkus = async (reports, taxSettings, isCrossYearPeriod) => {
  var { year, taxRate } = taxSettings;
  var recalculatedTaxSettings = { ...taxSettings };

  var { weeklyFinancialReport, paidStorageReport, advertisingReport } = reports;

  var { storageReportByYear } = getPaidStorageReportByYear(
    paidStorageReport,
    year,
    isCrossYearPeriod,
  );

  var { advertisingReportByYear } = getAdvertisingReportByYear(
    advertisingReport,
    year,
    isCrossYearPeriod,
  );

  var { weeklyFinancialReportByYear } = getWeeklyFinancialReportByYear(
    weeklyFinancialReport,
    year,
    isCrossYearPeriod,
  );

  var { parsedPaidStorageReport } = parsePaidStorageReport(storageReportByYear);

  var reportTotals = {};

  reportTotals.totalSold = calc.total.sold(weeklyFinancialReportByYear);

  reportTotals.totalStorageCost = calc.total.storageCost(
    weeklyFinancialReportByYear,
  );

  reportTotals.totalAdvertisingCosts = calc.total.advertisingCosts(
    advertisingReportByYear,
  );

  var skus = [];

  var { skuNamesFromWeeklyFinancialReport } =
    getSkuNamesFromWeeklyFinancialReport(weeklyFinancialReportByYear);

  var countOfNames = skuNamesFromWeeklyFinancialReport.length;

  for (var name of skuNamesFromWeeklyFinancialReport) {
    var skuFilteredReport = weeklyFinancialReportByYear.filter(
      (sku) => sku.vendorCode === name,
    );

    var skuStorageCost =
      parsedPaidStorageReport.find((item) => item.name === name)
        ?.skuStorageCost || 0;

    var { skuByYear } = getSkuByYear(skuFilteredReport, year);

    var sku = await parseSku(
      name,
      countOfNames,
      skuByYear,
      skuStorageCost,
      taxRate,
      reportTotals,
    );

    if (sku) {
      var { updatedTaxSettings } = recalculateSkuAndTaxSettings(
        sku,
        recalculatedTaxSettings,
      );

      recalculatedTaxSettings = Object.assign(
        recalculatedTaxSettings,
        updatedTaxSettings,
      );

      skus.push(sku);
    }

    skus = truncateSkuNums(skus);
  }

  return { skus, recalculatedTaxSettings };
};

export default processReportSkus;
