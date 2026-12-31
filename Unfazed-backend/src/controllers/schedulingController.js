const Availability = require("../models/Availability");
const Session = require("../models/Session");
const Therapist = require("../models/Therapist");
const Client = require("../models/Client");

// Helpers: convert "HH:mm" <-> minutes since midnight
const toMinutes = (timeStr) => {
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + m;
};

const toTimeStr = (mins) => {
  const h = Math.floor(mins / 60)
    .toString()
    .padStart(2, "0");
  const m = (mins % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
};

// @desc    Get authenticated therapist's availability
// @route   GET /api/scheduling/availability
// @access  Private
const getMyAvailability = async (req, res, next) => {
  try {
    let availability = await Availability.findOne({
      therapist: req.therapist._id,
    });
    if (!availability) {
      availability = await Availability.create({
        therapist: req.therapist._id,
      });
    }
    res.status(200).json({ success: true, availability });
  } catch (error) {
    next(error);
  }
};

// @desc    Update authenticated therapist's availability
// @route   PUT /api/scheduling/availability
// @access  Private
const updateMyAvailability = async (req, res, next) => {
  try {
    const { timezone, slotDurationMinutes, bufferMinutes, weeklySchedule } =
      req.body;

    const availability = await Availability.findOneAndUpdate(
      { therapist: req.therapist._id },
      {
        ...(timezone && { timezone }),
        ...(slotDurationMinutes !== undefined && { slotDurationMinutes }),
        ...(bufferMinutes !== undefined && { bufferMinutes }),
        ...(Array.isArray(weeklySchedule) && { weeklySchedule }),
      },
      { new: true, upsert: true, runValidators: true },
    );

    res.status(200).json({ success: true, availability });
  } catch (error) {
    next(error);
  }
};

// @desc    Get available slots for a therapist on a given date
// @route   GET /api/scheduling/:slug/slots?date=YYYY-MM-DD
// @access  Public
const getAvailableSlots = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const { date } = req.query;

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Valid date query (YYYY-MM-DD) is required",
        });
    }

    const therapist = await Therapist.findOne({ slug: slug.toLowerCase() });
    if (!therapist) {
      return res
        .status(404)
        .json({ success: false, message: "Therapist not found" });
    }

    let availability = await Availability.findOne({ therapist: therapist._id });
    if (!availability) {
      availability = await Availability.create({ therapist: therapist._id });
    }

    const [year, month, day] = date.split("-").map(Number);
    const dayOfWeek = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
    const dayConfig = availability.weeklySchedule.find(
      (d) => d.dayOfWeek === dayOfWeek,
    );

    if (!dayConfig || !dayConfig.enabled || dayConfig.slots.length === 0) {
      return res.status(200).json({
        success: true,
        date,
        slotDurationMinutes: availability.slotDurationMinutes,
        slots: [],
      });
    }

    // Fetch already booked slots for that date
    const bookedSessions = await Session.find({
      therapist: therapist._id,
      date,
      status: "scheduled",
    }).select("startTime");
    const bookedSet = new Set(bookedSessions.map((s) => s.startTime));

    const duration = availability.slotDurationMinutes;
    const step = duration + availability.bufferMinutes;
    const slots = [];

    for (const window of dayConfig.slots) {
      let current = toMinutes(window.start);
      const endLimit = toMinutes(window.end);

      while (current + duration <= endLimit) {
        const startTime = toTimeStr(current);
        const endTime = toTimeStr(current + duration);
        if (!bookedSet.has(startTime)) {
          slots.push({ startTime, endTime });
        }
        current += step;
      }
    }

    res.status(200).json({
      success: true,
      date,
      slotDurationMinutes: duration,
      slots,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Book a session slot publicly
// @route   POST /api/scheduling/:slug/book
// @access  Public
const bookSession = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const {
      clientName,
      clientEmail,
      clientPhone,
      date,
      startTime,
      endTime,
      notes,
    } = req.body;

    if (!clientName || !clientEmail || !date || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message:
          "clientName, clientEmail, date, startTime, and endTime are required",
      });
    }

    const therapist = await Therapist.findOne({ slug: slug.toLowerCase() });
    if (!therapist) {
      return res
        .status(404)
        .json({ success: false, message: "Therapist not found" });
    }

    const session = await Session.create({
      therapist: therapist._id,
      clientName,
      clientEmail,
      clientPhone: clientPhone || "",
      date,
      startTime,
      endTime,
      notes: notes || "",
    });

    // Automatically add or update the client in the therapist's CRM
    await Client.findOneAndUpdate(
      { therapist: therapist._id, email: clientEmail.toLowerCase().trim() },
      {
        $setOnInsert: {
          name: clientName.trim(),
          phone: clientPhone || "",
          source: "booking_page",
          status: "active",
        },
        ...(notes ? { $set: { intakeNotes: notes } } : {}),
      },
      { upsert: true, new: true },
    );

    res.status(201).json({ success: true, session });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This slot was just booked. Please pick another time.",
      });
    }
    next(error);
  }
};

// @desc    List authenticated therapist's sessions
// @route   GET /api/scheduling/sessions
// @access  Private
const getMySessions = async (req, res, next) => {
  try {
    const sessions = await Session.find({ therapist: req.therapist._id }).sort({
      date: 1,
      startTime: 1,
    });
    res.status(200).json({ success: true, sessions });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyAvailability,
  updateMyAvailability,
  getAvailableSlots,
  bookSession,
  getMySessions,
};
