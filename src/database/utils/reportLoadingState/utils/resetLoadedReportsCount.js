import { reportLoadingStateModel } from "../../../models/index.js";

var resetLoadedReportsCount = async (userId, session) => {
  return await reportLoadingStateModel.updateOne(
    { userId },
    { $set: { loadedReportsCount: 0 } },
    { session },
  );
};

export default resetLoadedReportsCount;
