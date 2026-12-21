var filteringOfRequiredPeriods = (
  loadingState,
  requiredPeriods,
  reportsFromDb,
) => {
  var resultOfFirstFiltering = [];
  var abandonedReportsAddedToQueue = false;

  var { reportsQueue, abandonedReports, emptyReportPeriods } = loadingState;

  while (requiredPeriods.length) {
    var period = requiredPeriods.shift();

    var report = reportsFromDb.find(
      (item) => item.dateFrom === period.dateFrom,
    );

    if (!report) {
      resultOfFirstFiltering.push(period);
    }
  }

  if (resultOfFirstFiltering.length === 0) {
    return { abandonedReportsAddedToQueue, filteredPeriods: [] };
  }

  var cb = (item) => item.dateFrom === elem.dateFrom;
  var resultOfSecondFiltering = [];

  while (resultOfFirstFiltering.length) {
    var elem = resultOfFirstFiltering.shift();
    if (!reportsQueue.find(cb)) {
      resultOfSecondFiltering.push(elem);
    }
  }

  if (resultOfSecondFiltering.length === 0) {
    return { abandonedReportsAddedToQueue, filteredPeriods: [] };
  }

  var resultOfThirdFiltering = [];

  if (emptyReportPeriods?.length) {
    while (resultOfSecondFiltering.length) {
      var elem = resultOfSecondFiltering.shift();

      var reportPeriodInEmptyReportPeriods = emptyReportPeriods.find(cb);

      if (!reportPeriodInEmptyReportPeriods) {
        resultOfThirdFiltering.push(elem);
      }
    }
  } else {
    resultOfThirdFiltering = resultOfSecondFiltering;
  }

  if (abandonedReports.length === 0) {
    return {
      abandonedReportsAddedToQueue,
      filteredPeriods: resultOfThirdFiltering,
    };
  }

  if (resultOfThirdFiltering.length === 0) {
    return { abandonedReportsAddedToQueue, filteredPeriods: [] };
  }

  var mergedArray = [...abandonedReports, ...resultOfThirdFiltering];
  var mergedArrayWithoutRepeat = [...new Set([...mergedArray])];

  return {
    abandonedReportsAddedToQueue: true,
    filteredPeriods: mergedArrayWithoutRepeat,
  };
};

export default filteringOfRequiredPeriods;
