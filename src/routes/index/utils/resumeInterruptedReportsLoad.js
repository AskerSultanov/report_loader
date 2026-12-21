import loader from "./loader.js";
import { logger } from "../../../logger.js";
import dbUtils from "../../../database/utils/index.js";

var { getUsersReportLoadingState } = dbUtils.reportLoadingStateModelUtils;

var oneMinMs = 60_000;

var oneMinuteDelay = async () => {
  return new Promise((res) => setTimeout(res, oneMinMs));
};
var resumeInterruptedReportsLoad = async () => {
  var { usersReportLoadingState } = await getUsersReportLoadingState();

  if (usersReportLoadingState.length) {
    logger.info("The download of interrupted reports will start in 1 minute.");

    await oneMinuteDelay();

    for (var user of usersReportLoadingState) {
      if (user.reportsQueue.length && !user.isReportLoadingIsStopped) {
        loader(user.userId);
      }
    }
  }
};

export default resumeInterruptedReportsLoad;
