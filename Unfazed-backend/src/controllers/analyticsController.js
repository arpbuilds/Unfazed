const Client = require('../models/Client');
const Session = require('../models/Session');
const SessionNote = require('../models/SessionNote');
const Payment = require('../models/Payment');

// @desc    Get practice analytics overview for the authenticated therapist
// @route   GET /api/analytics/overview
// @access  Private
const getOverview = async (req, res, next) => {
  try {
    const therapistId = req.therapist._id;

    const [clients, sessions, notes, payments] = await Promise.all([
      Client.find({ therapist: therapistId }).select('status createdAt'),
      Session.find({ therapist: therapistId }).select('date startTime endTime status clientName'),
      SessionNote.find({ therapist: therapistId }).select('noteType createdAt'),
      Payment.find({ therapist: therapistId }).select('amount status method paidAt createdAt'),
    ]);

    // Client status breakdown
    const clientStats = clients.reduce(
      (acc, c) => {
        acc.total += 1;
        acc[c.status] = (acc[c.status] || 0) + 1;
        return acc;
      },
      { total: 0, lead: 0, active: 0, paused: 0, archived: 0 }
    );

    // Session status breakdown
    const sessionStats = sessions.reduce(
      (acc, s) => {
        acc.total += 1;
        acc[s.status] = (acc[s.status] || 0) + 1;
        return acc;
      },
      { total: 0, scheduled: 0, completed: 0, cancelled: 0 }
    );

    // Note type breakdown
    const noteStats = notes.reduce(
      (acc, n) => {
        acc.total += 1;
        acc[n.noteType] = (acc[n.noteType] || 0) + 1;
        return acc;
      },
      { total: 0, progress: 0, SOAP: 0, DAP: 0, general: 0 }
    );

    // Revenue & payment method breakdown
    const revenueStats = payments.reduce(
      (acc, p) => {
        if (p.status === 'paid') {
          acc.totalCollected += p.amount;
          acc.paidCount += 1;
          acc.byMethod[p.method] = (acc.byMethod[p.method] || 0) + p.amount;
        } else if (p.status === 'pending') {
          acc.totalPending += p.amount;
          acc.pendingCount += 1;
        } else if (p.status === 'refunded') {
          acc.totalRefunded += p.amount;
        }
        return acc;
      },
      {
        totalCollected: 0,
        totalPending: 0,
        totalRefunded: 0,
        paidCount: 0,
        pendingCount: 0,
        byMethod: {},
      }
    );

    // Upcoming scheduled sessions (next 5 sorted by date)
    const today = new Date().toISOString().slice(0, 10);
    const upcomingSessions = sessions
      .filter((s) => s.status === 'scheduled' && s.date >= today)
      .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime))
      .slice(0, 5);

    res.status(200).json({
      success: true,
      overview: {
        clients: clientStats,
        sessions: sessionStats,
        notes: noteStats,
        revenue: revenueStats,
        upcomingSessions,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getOverview };