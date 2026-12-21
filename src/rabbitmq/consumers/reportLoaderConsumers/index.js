import { errorLogger } from "../../../logger.js";
import { channel } from "../../setupRabbitMQ.js";
import { dbClient } from "../../../database/index.js";
import dbUtils from "../../../database/utils/index.js";
import loader from "../../../routes/index/utils/loader.js";
import handleLongRangeReportLoading from "./handleLongRangeReportLoading.js";
import * as joiSchemas from "../../../routes/index/joiSchemas/index.schema.js";

var allUpTo = false;
var requeue = false;
var stopReason = "";
var statusOfReportLoadingStop = false;

var options = { noAck: false };

var queueName = "report.loading";
var resumeStoppedRoutingKey = "resume";
var abandonedReportLoadingRoutingKey = "abandoned";
var longRangeReportLoadingRoutingKey = "longrange";

var { addAbandonedReportsToQueue, updateReportLoadingStoppedStatus } =
  dbUtils.reportLoadingStateModelUtils;

export var reportLoaderConsumer = () => {
  channel.consume(queueName, reportLoaderConsumerCallback, options);
};

async function reportLoaderConsumerCallback(msg) {
  if (!msg.content) {
    return channel.nack(msg, allUpTo, requeue);
  }

  var session = await dbClient.startSession();

  try {
    var { needToCallLoader } = await session.withTransaction(async () => {
      var data = JSON.parse(msg.content);

      var routingKey = msg.fields?.routingKey;

      if (routingKey === longRangeReportLoadingRoutingKey) {
        var { error } = joiSchemas.reportLoaderSchema.validate(data);

        if (error) {
          channel.nack(msg, allUpTo, requeue);
          return { needToCallLoader: false };
        }

        var { needToCallLoader } = await handleLongRangeReportLoading(
          data,
          session,
        );

        return { needToCallLoader };
      } else if (routingKey === abandonedReportLoadingRoutingKey) {
        var { error } = joiSchemas.resumeReportLoadingSchema.validate(data);

        if (error) {
          channel.nack(msg, allUpTo, requeue);
          return { needToCallLoader: false };
        }

        await addAbandonedReportsToQueue(data.userId, session);

        return { needToCallLoader: true };
      } else if (routingKey === resumeStoppedRoutingKey) {
        var { error } = joiSchemas.resumeReportLoadingSchema.validate(data);

        if (error) {
          channel.nack(msg, allUpTo, requeue);

          return { needToCallLoader: false };
        }

        await updateReportLoadingStoppedStatus(
          userId,
          stopReason,
          session,
          statusOfReportLoadingStop,
        );

        return { needToCallLoader: true };
      }

      return { needToCallLoader: false };
    });

    channel.ack(msg);

    if (needToCallLoader) {
      loader(userId);
    }
  } catch (err) {
    errorLogger.info({ userId, err });

    channel.nack(msg, allUpTo, requeue);
  } finally {
    if (session && session?.inTransaction()) {
      await session?.endSession();
    }
  }
}
