const { canAccess } = require("../services/entitlementService");

const requireFeature = (featureKey) => async (req, res, next) => {
  try {
    const result = await canAccess(req.therapist._id, featureKey);
    if (!result.allowed) {
      return res.status(403).json({
        success: false,
        upgradeRequired: true,
        featureKey,
        tier: result.tier,
        message: result.reason,
      });
    }
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { requireFeature };
