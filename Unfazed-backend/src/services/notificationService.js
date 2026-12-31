/**
 * Event-driven Notification Service.
 * Stubs WhatsApp/SMS/Email delivery via structured logs so the architecture
 * stays isolated from external providers (swap in Nodemailer / Twilio / Meta API later).
 */
const queue = [];

const emitNotification = (event, payload) => {
  const entry = {
    id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    event,
    channel: payload.channel || "whatsapp_stub",
    recipient: payload.recipient || "unknown",
    message: payload.message || "",
    meta: payload.meta || {},
    createdAt: new Date().toISOString(),
  };

  queue.unshift(entry);
  if (queue.length > 50) queue.pop();

  console.log(
    `[NotificationService] ${event} -> ${entry.recipient}: ${entry.message}`,
  );
  return entry;
};

const notifyBookingConfirmed = ({
  therapistName,
  clientName,
  clientEmail,
  date,
  startTime,
}) =>
  emitNotification("BOOKING_CONFIRMED", {
    recipient: clientEmail,
    message: `Hi ${clientName}, your session with ${therapistName} is confirmed for ${date} at ${startTime}.`,
    meta: { date, startTime },
  });

const notifyPaymentReceived = ({
  clientName,
  clientEmail,
  amount,
  currency = "INR",
}) =>
  emitNotification("PAYMENT_RECEIVED", {
    recipient: clientEmail,
    message: `Hi ${clientName}, we received your payment of ${currency} ${amount}. Thank you!`,
    meta: { amount, currency },
  });

const notifySessionReminder = ({ clientName, clientEmail, date, startTime }) =>
  emitNotification("SESSION_REMINDER_24H", {
    recipient: clientEmail,
    message: `Reminder: Your therapy session is tomorrow (${date}) at ${startTime}.`,
    meta: { date, startTime },
  });

const getRecentNotifications = () => queue;

module.exports = {
  emitNotification,
  notifyBookingConfirmed,
  notifyPaymentReceived,
  notifySessionReminder,
  getRecentNotifications,
};
