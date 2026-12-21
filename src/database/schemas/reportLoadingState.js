import { Schema } from "mongoose";

var reportLoadingStateSchema = new Schema(
  {
    userId: { type: String, required: true },
    loadedReportsCount: { type: Number, default: 0 },
    queueCapacity: { type: Number, default: 0, min: 0 },
    loadingInProgress: { type: Boolean, default: false },
    lastReportRequestTimestamp: { type: Number, default: 0 },
    freshReportPeriodIndex: { type: Number, required: false },
    loadingStopReason: { type: String, default: "", required: false },
    isReportLoadingIsStopped: { type: Boolean, required: true, default: false },

    lastLoadedReport: {
      required: false,
      ref: "Last_loaded_report",
      type: Schema.Types.ObjectId,
    },

    reportsQueue: [
      {
        required: false,
        ref: "Report_periods_queue",
        type: Schema.Types.ObjectId,
      },
    ],

    abandonedReports: [
      {
        required: false,
        ref: "Abandoned_report_period",
        type: Schema.Types.ObjectId,
      },
    ],

    emptyReportPeriods: [
      {
        required: false,
        ref: "Empty_report_period",
        type: Schema.Types.ObjectId,
      },
    ],
  },
  { autoIndex: false },
);

reportLoadingStateSchema.index({ userId: 1 }, { unique: true });

export default reportLoadingStateSchema;
