import { reportLoadingStateModel } from "../../../models/index.js";

var setLoadingProgressStatus = async (userId, loadingStatus, session) => {
  var updateQuery =
    loadingStatus === "loading"
      ? { loadingInProgress: true }
      : { queueCapacity: 0, loadingInProgress: false };

  await reportLoadingStateModel.updateOne(
    { userId },
    { $set: updateQuery },
    { session },
  );
};

export default setLoadingProgressStatus;
