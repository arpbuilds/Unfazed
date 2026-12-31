const mongoose = require("mongoose");

const subscriptionTierConfigSchema = new mongoose.Schema(
  {
    tier: {
      type: String,
      required: true,
      unique: true,
      enum: ["free", "pro", "studio"],
      lowercase: true,
    },
    displayName: { type: String, required: true },
    monthlyPriceINR: { type: Number, required: true, default: 0 },
    caps: {
      maxActiveClients: { type: Number, required: true, default: 5 }, // -1 for unlimited
    },
    features: {
      structuredNoteTemplates: { type: Boolean, default: false }, // SOAP / DAP
      advancedAnalytics: { type: Boolean, default: false }, // revenue trends, method breakdown
      liveChat: { type: Boolean, default: false },
      pdfInvoices: { type: Boolean, default: false },
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model(
  "SubscriptionTierConfig",
  subscriptionTierConfigSchema,
);
