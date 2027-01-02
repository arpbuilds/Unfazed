const express = require("express");
const {
  getProfileBySlug,
  updateProfile,
} = require("../controllers/therapistController");
const { protect } = require("../middleware/authMiddleware");
const { getTierConfigForTherapist } = require("../services/entitlementService");

const router = express.Router();

// Keep static routes above /:slug so they aren't treated as a slug
router.put("/profile", protect, updateProfile);
router.get("/entitlements", protect, async (req, res, next) => {
  try {
    const data = await getTierConfigForTherapist(req.therapist._id);
    res.status(200).json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
});
router.get("/:slug", getProfileBySlug);

module.exports = router;
