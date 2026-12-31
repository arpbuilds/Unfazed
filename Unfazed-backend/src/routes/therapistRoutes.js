const express = require('express');
const { getProfileBySlug, updateProfile } = require('../controllers/therapistController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Keep /profile above /:slug so "profile" isn't treated as a slug
router.put('/profile', protect, updateProfile);
router.get('/:slug', getProfileBySlug);

module.exports = router;