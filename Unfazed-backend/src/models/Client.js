const mongoose = require("mongoose");

const clientSchema = new mongoose.Schema(
  {
    therapist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Therapist",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Client name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Client email is required"],
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: ["lead", "active", "paused", "archived"],
      default: "active",
    },
    source: {
      type: String,
      enum: ["booking_page", "manual", "referral"],
      default: "manual",
    },
    tags: {
      type: [String],
      default: [],
    },
    intakeNotes: {
      type: String,
      default: "",
    },
    emergencyContact: {
      name: { type: String, default: "" },
      phone: { type: String, default: "" },
    },
  },
  { timestamps: true },
);

// Each client email is unique per therapist
clientSchema.index({ therapist: 1, email: 1 }, { unique: true });

module.exports = mongoose.model("Client", clientSchema);
