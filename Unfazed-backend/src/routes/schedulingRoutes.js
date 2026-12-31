const express = require("express");
const {
  getMyAvailability,
  updateMyAvailability,
  getAvailableSlots,
  bookSession,
  getMySessions,
} = require("../controllers/schedulingController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Therapist private routes (keep above /:slug routes)
router.get("/availability", protect, getMyAvailability);
router.put("/availability", protect, updateMyAvailability);
router.get("/sessions", protect, getMySessions);

// Public client booking routes
router.get("/:slug/slots", getAvailableSlots);
router.post("/:slug/book", bookSession);

module.exports = router;
