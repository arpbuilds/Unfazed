const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
  {
    therapist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Therapist",
      required: true,
      index: true,
    },
    clientName: {
      type: String,
      required: [true, "Client name is required"],
      trim: true,
    },
    clientEmail: {
      type: String,
      required: [true, "Client email is required"],
      lowercase: true,
      trim: true,
    },
    clientPhone: {
      type: String,
      trim: true,
      default: "",
    },
    date: {
      type: String, // "YYYY-MM-DD"
      required: true,
      index: true,
    },
    startTime: {
      type: String, // "10:00"
      required: true,
    },
    endTime: {
      type: String, // "10:50"
      required: true,
    },
    status: {
      type: String,
      enum: ["scheduled", "completed", "cancelled"],
      default: "scheduled",
    },
    notes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

// Prevent double-booking the exact same therapist + date + startTime
sessionSchema.index(
  { therapist: 1, date: 1, startTime: 1 },
  { unique: true, partialFilterExpression: { status: "scheduled" } },
);

module.exports = mongoose.model("Session", sessionSchema);
