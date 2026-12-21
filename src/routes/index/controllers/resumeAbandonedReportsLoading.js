import loader from "../utils/loader.js";
import { dbClient } from "../../../database/index.js";
import dbUtils from "../../../database/utils/index.js";

var { addAbandonedReportsToQueue } = dbUtils.reportLoadingStateModelUtils;

var resumeAbandonedReportsLoading = async (req, res) => {
  res.sendStatus(202);

  var { userId } = req.body;

  var session = await dbClient.startSession();

  try {
    await session.withTransaction(async () => {
      await addAbandonedReportsToQueue(userId, session).then(() =>
        setTimeout(() => {
          loader(userId);
        }, 3000),
      );
    });
  } catch (err) {
    errorLogger.info({ userId, err });
  } finally {
    if (session && session?.inTransaction()) {
      await session?.endSession();
    }
  }
};

export default resumeAbandonedReportsLoading;
