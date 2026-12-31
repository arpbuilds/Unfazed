const express = require("express");
const {
  getProfileBySlug,
  updateProfile,
} = require("../controllers/therapistController");
const { protect } = require("../middleware/authMiddleware");
const { getTierConfigForTherapist } = require("../services/entitlementService");

const router = express.Router();

// Keep /profile above /:slug so "profile" isn't treated as a slug
router.put("/profile", protect, updateProfile);
router.get("/:slug", getProfileBySlug);
router.get("/entitlements", protect, async (req, res, next) => {
  try {
    const data = await getTierConfigForTherapist(req.therapist._id);
    res.status(200).json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
