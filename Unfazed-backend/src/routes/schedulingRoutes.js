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

router.get("/availability", protect, getMyAvailability);
router.put("/availability", protect, updateMyAvailability);
router.get("/sessions", protect, getMySessions);

router.get("/:slug/slots", getAvailableSlots);
router.post("/:slug/book", bookSession);

module.exports = router;
