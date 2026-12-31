const mongoose = require("mongoose");

const sessionNoteSchema = new mongoose.Schema(
  {
    therapist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Therapist",
      required: true,
      index: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: [true, "Client reference is required"],
      index: true,
    },
    session: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Session",
      default: null,
    },
    title: {
      type: String,
      required: [true, "Note title is required"],
      trim: true,
    },
    noteType: {
      type: String,
      enum: ["SOAP", "DAP", "progress", "general"],
      default: "progress",
    },
    content: {
      type: String, // HTML from TipTap rich-text editor
      default: "",
    },
    tags: {
      type: [String],
      default: [],
    },
    isLocked: {
      type: Boolean,
      default: false,
    },
    visibility: {
      type: String,
      enum: ["private", "shared"],
      default: "private", // Always private by default for safety
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("SessionNote", sessionNoteSchema);
