const Therapist = require("../models/Therapist");
const Client = require("../models/Client");
const Session = require("../models/Session");
const SessionNote = require("../models/SessionNote");
const Payment = require("../models/Payment");

// @desc    Get client portal data (sessions, payments, and SHARED notes ONLY)
// @route   POST /api/portal/:slug/lookup
// @access  Public (scoped strictly by therapist slug + client email)
const getClientPortal = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const { email } = req.body;

    if (!email || !email.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Email is required" });
    }

    const therapist = await Therapist.findOne({
      slug: slug.toLowerCase(),
    }).select("name slug headline specializations languages");
    if (!therapist) {
      return res
        .status(404)
        .json({ success: false, message: "Therapist not found" });
    }

    const client = await Client.findOne({
      therapist: therapist._id,
      email: email.trim().toLowerCase(),
    }).select("name email status");

    if (!client) {
      return res.status(404).json({
        success: false,
        message: "No client record found for this email with this therapist.",
      });
    }

    const [sessions, payments, sharedNotes] = await Promise.all([
      Session.find({ therapist: therapist._id, clientEmail: client.email })
        .select("date startTime endTime status")
        .sort({ date: -1, startTime: -1 }),
      Payment.find({ therapist: therapist._id, client: client._id })
        .select("amount currency status method description paidAt createdAt")
        .sort({ createdAt: -1 }),
      // CRITICAL: Hardcoded visibility: 'shared' so private notes NEVER leave the server
      SessionNote.find({
        therapist: therapist._id,
        client: client._id,
        visibility: "shared",
      })
        .select("title noteType content tags createdAt updatedAt")
        .sort({ updatedAt: -1 }),
    ]);

    res.status(200).json({
      success: true,
      portal: {
        therapist,
        client,
        sessions,
        payments,
        sharedNotes,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getClientPortal };
