import express from "express";
import { logger } from "./logger.js";
import { runDB } from "./database/index.js";
import router from "./routes/index/index.js";
import { serverEmitter } from "./customEvent/index.js";
import errorHandler from "./middleware/errorHandler.js";
import runReportPeriodsWriter from "./dateUtils/index.js";
import resumeInterruptedReportsLoad from "./routes/index/utils/resumeInterruptedReportsLoad.js";

import { initConsumers } from "./rabbitmq/consumers/index.js";

var server;

(async () => {
  //initConsumers()
  runReportPeriodsWriter();

  await runDB();
})();

serverEmitter.on("start", () => {
  if (!server) {
    server = express();

    server.use(express.urlencoded());
    server.use(express.json());

    server.use("/", router);

    server.use(errorHandler);

    server = server.listen(process.env.PORT, process.env.HOST);

    logger.info("---------- SERVER RUN ----------");
    resumeInterruptedReportsLoad();
  }
});

serverEmitter.on("close", () => {
  if (server && server?.close) {
    server.close(() => {
      server.removeAllListeners();
      server = null;
      logger.info("---------- SERVER CLOSED ----------");
    });
  }
});
