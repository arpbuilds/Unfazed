const Therapist = require("../models/Therapist");
const SubscriptionTierConfig = require("../models/SubscriptionTierConfig");
const Client = require("../models/Client");

/**
 * Single source of truth for tier-based feature gating.
 * Never check therapist.subscriptionTier strings directly in routes or controllers.
 */
const canAccess = async (therapistId, featureKey) => {
  const therapist =
    await Therapist.findById(therapistId).select("subscriptionTier");
  if (!therapist) {
    return { allowed: false, reason: "Therapist not found", tier: null };
  }

  const tier = therapist.subscriptionTier || "free";
  const config = await SubscriptionTierConfig.findOne({ tier });

  if (!config) {
    return {
      allowed: false,
      reason: `Tier config missing for "${tier}"`,
      tier,
    };
  }

  // Cap-based check: active client limit
  if (featureKey === "add_active_client") {
    const max = config.caps.maxActiveClients;
    if (max === -1) return { allowed: true, tier, limit: -1 };

    const activeCount = await Client.countDocuments({
      therapist: therapistId,
      status: "active",
    });

    if (activeCount >= max) {
      return {
        allowed: false,
        reason: `Active client limit (${max}) reached on the ${config.displayName} plan. Upgrade to add more.`,
        tier,
        limit: max,
        current: activeCount,
      };
    }
    return { allowed: true, tier, limit: max, current: activeCount };
  }

  // Boolean feature-flag checks
  if (Object.prototype.hasOwnProperty.call(config.features, featureKey)) {
    const allowed = Boolean(config.features[featureKey]);
    return {
      allowed,
      reason: allowed
        ? null
        : `Feature "${featureKey}" requires a higher plan than ${config.displayName}.`,
      tier,
    };
  }

  return { allowed: false, reason: `Unknown feature key: ${featureKey}`, tier };
};

const getTierConfigForTherapist = async (therapistId) => {
  const therapist =
    await Therapist.findById(therapistId).select("subscriptionTier");
  const tier = therapist?.subscriptionTier || "free";
  const config = await SubscriptionTierConfig.findOne({ tier });
  return { tier, config };
};

module.exports = { canAccess, getTierConfigForTherapist };
