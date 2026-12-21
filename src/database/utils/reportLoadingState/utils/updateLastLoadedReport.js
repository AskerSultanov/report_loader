import {
  lastLoadedReportsModel,
  reportLoadingStateModel,
} from "../../../models/index.js";

var updateLastLoadedReport = async (lastLoadedReport, session) => {
  var { userId } = lastLoadedReport;
  var result = await lastLoadedReportsModel.updateOne(
    { userId },
    { $set: lastLoadedReport },
    { session, upsert: true },
  );

  if (result.upsertedId) {
    await reportLoadingStateModel.updateOne(
      { userId },
      {
        $inc: { loadedReportsCount: 1 },
        $set: { lastLoadedReport: result.upsertedId },
      },
      { session },
    );
  } else {
    await reportLoadingStateModel.updateOne(
      { userId },
      { $inc: { loadedReportsCount: 1 } },
      { session },
    );
  }
};
export default updateLastLoadedReport;
