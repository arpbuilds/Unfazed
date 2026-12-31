const express = require("express");
const { getOverview } = require("../controllers/analyticsController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All analytics routes are private to the authenticated therapist
router.use(protect);

router.get("/overview", getOverview);

module.exports = router;
