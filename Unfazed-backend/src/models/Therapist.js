const mongoose = require("mongoose");

const therapistSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password_hash: {
      type: String,
      required: true,
      select: false, // never returned in queries unless explicitly selected
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    headline: {
      type: String,
      trim: true,
      default: "",
    },
    bio: {
      type: String,
      default: "",
    },
    specializations: {
      type: [String],
      default: [],
    },
    languages: {
      type: [String],
      default: [],
    },
    profileImage: {
      type: String,
      default: "",
    },
    subscriptionTier: {
      type: String,
      enum: ["free", "pro", "studio"],
      default: "free",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Therapist", therapistSchema);
