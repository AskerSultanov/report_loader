import { reportLoadingStateModel } from "../../../models/index.js";

var updateReportLoadingStoppedStatus = async (
  userId,
  reason,
  session,
  newStatus = true,
) => {
  await reportLoadingStateModel.updateOne(
    { userId },
    {
      $set: { isReportLoadingIsStopped: newStatus, loadingStopReason: reason },
    },
    { session },
  );
};

export default updateReportLoadingStoppedStatus;
