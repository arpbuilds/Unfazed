const Therapist = require("../models/Therapist");

const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const generateUniqueSlug = async (name) => {
  const baseSlug = slugify(name) || "therapist";
  let slug = baseSlug;
  let counter = 1;

  while (await Therapist.exists({ slug })) {
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }

  return slug;
};

module.exports = { slugify, generateUniqueSlug };
