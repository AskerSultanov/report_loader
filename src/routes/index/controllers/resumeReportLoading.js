import loader from "../utils/loader.js";
import { dbClient } from "../../../database/index.js";
import dbUtils from "../../../database/utils/index.js";

var status = false;
var stopReason = "";

var { getUserReportLoadingState, updateReportLoadingStoppedStatus } =
  dbUtils.reportLoadingStateModelUtils;

var resumeReportLoading = async (req, res) => {
  res.sendStatus(202);

  var { userId } = req.body;

  var session = await dbClient.startSession();

  try {
    var { needToCallLoader } = await session.withTransaction(async () => {
      var { reportLoadingState } = await getUserReportLoadingState(
        userId,
        session,
      );

      if (!reportLoadingState.isReportLoadingIsStopped) {
        return { needToCallLoader: false };
      }

      await updateReportLoadingStoppedStatus(
        userId,
        stopReason,
        session,
        status,
      );

      return { needToCallLoader: true };
    });

    if (needToCallLoader) {
      loader(userId);
    }
  } catch (err) {
    errorLogger.info({ userId, err });
  } finally {
    if (session && session?.inTransaction()) {
      await session?.endSession();
    }
  }
};

export default resumeReportLoading;
