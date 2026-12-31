require("dotenv").config();
const mongoose = require("mongoose");
const SubscriptionTierConfig = require("../models/SubscriptionTierConfig");

const TIERS = [
  {
    tier: "free",
    displayName: "Starter (Free)",
    monthlyPriceINR: 0,
    caps: { maxActiveClients: 5 },
    features: {
      structuredNoteTemplates: false,
      advancedAnalytics: false,
      liveChat: false,
      pdfInvoices: false,
    },
  },
  {
    tier: "pro",
    displayName: "Pro",
    monthlyPriceINR: 999,
    caps: { maxActiveClients: 50 },
    features: {
      structuredNoteTemplates: true,
      advancedAnalytics: true,
      liveChat: true,
      pdfInvoices: true,
    },
  },
  {
    tier: "studio",
    displayName: "Studio",
    monthlyPriceINR: 2499,
    caps: { maxActiveClients: -1 },
    features: {
      structuredNoteTemplates: true,
      advancedAnalytics: true,
      liveChat: true,
      pdfInvoices: true,
    },
  },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  for (const t of TIERS) {
    await SubscriptionTierConfig.findOneAndUpdate({ tier: t.tier }, t, {
      upsert: true,
      new: true,
    });
  }
  console.log("Seeded SubscriptionTierConfig tiers successfully.");
  await mongoose.disconnect();
})();
