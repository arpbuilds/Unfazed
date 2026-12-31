const mongoose = require("mongoose");

const timeWindowSchema = new mongoose.Schema(
  {
    start: { type: String, required: true }, // "09:00" (24h HH:mm)
    end: { type: String, required: true }, // "17:00"
  },
  { _id: false },
);

const dayScheduleSchema = new mongoose.Schema(
  {
    dayOfWeek: { type: Number, required: true, min: 0, max: 6 }, // 0 = Sun ... 6 = Sat
    enabled: { type: Boolean, default: false },
    slots: { type: [timeWindowSchema], default: [] },
  },
  { _id: false },
);

const availabilitySchema = new mongoose.Schema(
  {
    therapist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Therapist",
      required: true,
      unique: true,
    },
    timezone: {
      type: String,
      default: "Asia/Kolkata",
    },
    slotDurationMinutes: {
      type: Number,
      default: 50,
      min: 15,
      max: 180,
    },
    bufferMinutes: {
      type: Number,
      default: 10,
      min: 0,
      max: 60,
    },
    weeklySchedule: {
      type: [dayScheduleSchema],
      default: () => [
        { dayOfWeek: 0, enabled: false, slots: [] },
        {
          dayOfWeek: 1,
          enabled: true,
          slots: [{ start: "10:00", end: "17:00" }],
        },
        {
          dayOfWeek: 2,
          enabled: true,
          slots: [{ start: "10:00", end: "17:00" }],
        },
        {
          dayOfWeek: 3,
          enabled: true,
          slots: [{ start: "10:00", end: "17:00" }],
        },
        {
          dayOfWeek: 4,
          enabled: true,
          slots: [{ start: "10:00", end: "17:00" }],
        },
        {
          dayOfWeek: 5,
          enabled: true,
          slots: [{ start: "10:00", end: "17:00" }],
        },
        { dayOfWeek: 6, enabled: false, slots: [] },
      ],
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Availability", availabilitySchema);
