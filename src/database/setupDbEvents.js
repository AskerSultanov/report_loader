import { logger } from "../logger.js";
import { serverEmitter } from "../customEvent/index.js";

var eventsConfigured = false;
var isReconnecting = false;

var setupDbEvents = (dbInstance) => {
  if (eventsConfigured) {
    return;
  }

  eventsConfigured = true;

  dbInstance.connection.on("error", (err) => {
    isReconnecting = true;

    var msg = "DB connection error: " + err.message;
    logger.fatal(msg);
  });

  dbInstance.connection.on("disconnected", () => {
    isReconnecting = true;

    serverEmitter.emit("close");

    var msg = "---------- DB DISCONNECTED ----------";
    logger.warn(msg);
  });

  dbInstance.connection.on("connected", () => {
    if (isReconnecting) {
      var msg = "---------- DB RECONNECTED ----------";
      logger.info(msg);

      isReconnecting = false;
      serverEmitter.emit("start");
    } else {
      var msg = "---------- DB CONNECTED ----------";

      logger.info(msg);
    }
  });
};

export default setupDbEvents;
