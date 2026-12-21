import mongoose from "mongoose";
import { logger } from "../logger.js";
import setupDbEvents from "./setupDbEvents.js";
import getClientOptions from "./getClientOptions.js";
import { serverEmitter } from "../customEvent/index.js";

var dbClient = mongoose.connection;

var killAllSessions = async () =>
  await dbClient.db.command({ killAllSessions: [] });

var runDB = async () => {
  setupDbEvents(mongoose);

  while (true) {
    try {
      await mongoose.connect(process.env.MONGO_URI, getClientOptions());
      await mongoose.syncIndexes();
      serverEmitter.emit("start");
      break;
    } catch (err) {
      logger.fatal(
        { dbConnectionError: err.message },
        "Initial DB connection failed, retrying in 5s...",
      );

      await new Promise((r) => setTimeout(r, 5000));
    }
  }
};

export { runDB, dbClient };
