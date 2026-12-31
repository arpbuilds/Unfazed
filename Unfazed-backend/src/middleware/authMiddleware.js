const jwt = require("jsonwebtoken");
const Therapist = require("../models/Therapist");

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ success: false, message: "Not authorized, no token" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const therapist = await Therapist.findById(decoded.id);
    if (!therapist) {
      return res
        .status(401)
        .json({
          success: false,
          message: "Not authorized, therapist not found",
        });
    }

    req.therapist = therapist;
    next();
  } catch (error) {
    return res
      .status(401)
      .json({ success: false, message: "Not authorized, token invalid" });
  }
};

module.exports = { protect };
