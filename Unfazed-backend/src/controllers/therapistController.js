const Therapist = require("../models/Therapist");
const { slugify } = require("../utils/generateSlug");

// @desc    Get public therapist profile by slug
// @route   GET /api/therapists/:slug
// @access  Public
const getProfileBySlug = async (req, res, next) => {
  try {
    const slug = req.params.slug.toLowerCase();
    const therapist = await Therapist.findOne({ slug }).select(
      "name slug headline bio specializations languages profileImage",
    );

    if (!therapist) {
      return res
        .status(404)
        .json({ success: false, message: "Therapist profile not found" });
    }

    res.status(200).json({ success: true, therapist });
  } catch (error) {
    next(error);
  }
};

// @desc    Update authenticated therapist profile
// @route   PUT /api/therapists/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const {
      name,
      headline,
      bio,
      specializations,
      languages,
      profileImage,
      slug,
    } = req.body;
    const therapist = await Therapist.findById(req.therapist._id);

    if (!therapist) {
      return res
        .status(404)
        .json({ success: false, message: "Therapist not found" });
    }

    if (name !== undefined) therapist.name = name.trim();
    if (headline !== undefined) therapist.headline = headline.trim();
    if (bio !== undefined) therapist.bio = bio;
    if (Array.isArray(specializations))
      therapist.specializations = specializations;
    if (Array.isArray(languages)) therapist.languages = languages;
    if (profileImage !== undefined) therapist.profileImage = profileImage;

    // Allow custom slug update with uniqueness validation
    if (slug !== undefined) {
      const normalizedSlug = slugify(slug);
      if (!normalizedSlug) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid slug" });
      }
      if (normalizedSlug !== therapist.slug) {
        const exists = await Therapist.exists({
          slug: normalizedSlug,
          _id: { $ne: therapist._id },
        });
        if (exists) {
          return res
            .status(409)
            .json({ success: false, message: "Slug is already taken" });
        }
        therapist.slug = normalizedSlug;
      }
    }

    await therapist.save();

    res.status(200).json({
      success: true,
      therapist: {
        id: therapist._id,
        name: therapist.name,
        email: therapist.email,
        slug: therapist.slug,
        headline: therapist.headline,
        bio: therapist.bio,
        specializations: therapist.specializations,
        languages: therapist.languages,
        profileImage: therapist.profileImage,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfileBySlug, updateProfile };
