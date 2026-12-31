const Client = require("../models/Client");
const Session = require("../models/Session");
const SessionNote = require("../models/SessionNote");
const Payment = require("../models/Payment");

// @desc    Get practice analytics overview using MongoDB aggregation pipelines
// @route   GET /api/analytics/overview
// @access  Private
const getOverview = async (req, res, next) => {
  try {
    const therapistId = req.therapist._id;
    const today = new Date().toISOString().slice(0, 10);

    const [
      clientAgg,
      sessionAgg,
      noteAgg,
      revenueStatusAgg,
      revenueMethodAgg,
      upcomingSessions,
    ] = await Promise.all([
      Client.aggregate([
        { $match: { therapist: therapistId } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Session.aggregate([
        { $match: { therapist: therapistId } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      SessionNote.aggregate([
        { $match: { therapist: therapistId } },
        { $group: { _id: "$noteType", count: { $sum: 1 } } },
      ]),
      Payment.aggregate([
        { $match: { therapist: therapistId } },
        {
          $group: {
            _id: "$status",
            totalAmount: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },
      ]),
      Payment.aggregate([
        { $match: { therapist: therapistId, status: "paid" } },
        { $group: { _id: "$method", totalAmount: { $sum: "$amount" } } },
      ]),
      Session.find({
        therapist: therapistId,
        status: "scheduled",
        date: { $gte: today },
      })
        .select("date startTime endTime status clientName")
        .sort({ date: 1, startTime: 1 })
        .limit(5),
    ]);

    const clients = { total: 0, lead: 0, active: 0, paused: 0, archived: 0 };
    for (const row of clientAgg) {
      clients[row._id] = row.count;
      clients.total += row.count;
    }

    const sessions = { total: 0, scheduled: 0, completed: 0, cancelled: 0 };
    for (const row of sessionAgg) {
      sessions[row._id] = row.count;
      sessions.total += row.count;
    }

    const notes = { total: 0, progress: 0, SOAP: 0, DAP: 0, general: 0 };
    for (const row of noteAgg) {
      notes[row._id] = row.count;
      notes.total += row.count;
    }

    const revenue = {
      totalCollected: 0,
      totalPending: 0,
      totalRefunded: 0,
      paidCount: 0,
      pendingCount: 0,
      byMethod: {},
    };
    for (const row of revenueStatusAgg) {
      if (row._id === "paid") {
        revenue.totalCollected = row.totalAmount;
        revenue.paidCount = row.count;
      } else if (row._id === "pending") {
        revenue.totalPending = row.totalAmount;
        revenue.pendingCount = row.count;
      } else if (row._id === "refunded") {
        revenue.totalRefunded = row.totalAmount;
      }
    }
    for (const row of revenueMethodAgg) {
      revenue.byMethod[row._id] = row.totalAmount;
    }

    res.status(200).json({
      success: true,
      overview: { clients, sessions, notes, revenue, upcomingSessions },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getOverview };
