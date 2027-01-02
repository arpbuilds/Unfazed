const Payment = require("../models/Payment");
const Client = require("../models/Client");
const { notifyPaymentReceived } = require("../services/notificationService");
const crypto = require("crypto");
const razorpay = require("../config/razorpay");
const { streamInvoicePDF } = require("../services/invoiceService");

// @desc    List payments for the authenticated therapist
// @route   GET /api/payments?status=&clientId=
// @access  Private
const getPayments = async (req, res, next) => {
  try {
    const { status, clientId } = req.query;
    const filter = { therapist: req.therapist._id };

    if (status && status !== "all") filter.status = status;
    if (clientId) filter.client = clientId;

    const payments = await Payment.find(filter)
      .populate("client", "name email")
      .populate("session", "date startTime endTime")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, payments });
  } catch (error) {
    next(error);
  }
};

// @desc    Get payment summary totals for the authenticated therapist
// @route   GET /api/payments/summary
// @access  Private
const getPaymentSummary = async (req, res, next) => {
  try {
    const payments = await Payment.find({
      therapist: req.therapist._id,
    }).select("amount status");

    const summary = payments.reduce(
      (acc, p) => {
        if (p.status === "paid") {
          acc.totalCollected += p.amount;
          acc.paidCount += 1;
        } else if (p.status === "pending") {
          acc.totalPending += p.amount;
          acc.pendingCount += 1;
        } else if (p.status === "refunded") {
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
      },
    );

    res.status(200).json({ success: true, summary });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a payment / invoice record
// @route   POST /api/payments
// @access  Private
const createPayment = async (req, res, next) => {
  try {
    const {
      clientId,
      sessionId,
      amount,
      currency,
      status,
      method,
      description,
      transactionRef,
    } = req.body;

    if (!clientId || amount === undefined) {
      return res.status(400).json({
        success: false,
        message: "clientId and amount are required",
      });
    }

    const client = await Client.findOne({
      _id: clientId,
      therapist: req.therapist._id,
    });
    if (!client) {
      return res
        .status(404)
        .json({ success: false, message: "Client not found" });
    }

    const finalStatus = status || "pending";

    const payment = await Payment.create({
      therapist: req.therapist._id,
      client: client._id,
      session: sessionId || null,
      amount: Number(amount),
      currency: currency || "INR",
      status: finalStatus,
      method: method || "upi",
      description: description || "Therapy Session",
      transactionRef: transactionRef || "",
      paidAt: finalStatus === "paid" ? new Date() : null,
    });

    const populated = await Payment.findById(payment._id)
      .populate("client", "name email")
      .populate("session", "date startTime endTime");

    if (finalStatus === "paid") {
      notifyPaymentReceived({
        clientName: populated.client?.name || "Client",
        clientEmail: populated.client?.email || "",
        amount: populated.amount,
        currency: populated.currency,
      });
    }

    res.status(201).json({ success: true, payment: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a payment status or details
// @route   PUT /api/payments/:id
// @access  Private
const updatePayment = async (req, res, next) => {
  try {
    const { amount, status, method, description, transactionRef } = req.body;

    const payment = await Payment.findOne({
      _id: req.params.id,
      therapist: req.therapist._id,
    });

    if (!payment) {
      return res
        .status(404)
        .json({ success: false, message: "Payment not found" });
    }

    const wasPaid = payment.status === "paid";

    if (amount !== undefined) payment.amount = Number(amount);
    if (method !== undefined) payment.method = method;
    if (description !== undefined) payment.description = description;
    if (transactionRef !== undefined) payment.transactionRef = transactionRef;
    if (status !== undefined) {
      payment.status = status;
      if (status === "paid" && !payment.paidAt) {
        payment.paidAt = new Date();
      } else if (status !== "paid") {
        payment.paidAt = null;
      }
    }

    await payment.save();

    const populated = await Payment.findById(payment._id)
      .populate("client", "name email")
      .populate("session", "date startTime endTime");

    if (!wasPaid && payment.status === "paid") {
      notifyPaymentReceived({
        clientName: populated.client?.name || "Client",
        clientEmail: populated.client?.email || "",
        amount: populated.amount,
        currency: populated.currency,
      });
    }

    res.status(200).json({ success: true, payment: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a payment record
// @route   DELETE /api/payments/:id
// @access  Private
const deletePayment = async (req, res, next) => {
  try {
    const payment = await Payment.findOneAndDelete({
      _id: req.params.id,
      therapist: req.therapist._id,
    });

    if (!payment) {
      return res
        .status(404)
        .json({ success: false, message: "Payment not found" });
    }

    res.status(200).json({ success: true, message: "Payment deleted" });
  } catch (error) {
    next(error);
  }
};
// @desc    Create a Razorpay test-mode order for an existing payment invoice
// @route   POST /api/payments/:id/create-order
// @access  Private
const createRazorpayOrder = async (req, res, next) => {
  try {
    if (!razorpay) {
      return res.status(503).json({
        success: false,
        message: "Razorpay keys are not configured on the server.",
      });
    }

    const payment = await Payment.findOne({
      _id: req.params.id,
      therapist: req.therapist._id,
    });
    if (!payment) {
      return res
        .status(404)
        .json({ success: false, message: "Payment not found" });
    }

    const order = await razorpay.orders.create({
      amount: Math.round(payment.amount * 100), // paise
      currency: payment.currency || "INR",
      receipt: `rcpt_${payment._id}`,
    });

    payment.gatewayOrderId = order.id;
    await payment.save();

    res.status(200).json({
      success: true,
      order,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Razorpay webhook handler (verifies HMAC signature, marks invoice paid)
// @route   POST /api/payments/webhook
// @access  Public (verified via x-razorpay-signature)
const handleRazorpayWebhook = async (req, res, next) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers["x-razorpay-signature"];

    if (!secret || !signature) {
      return res.status(401).json({
        success: false,
        message: "Missing webhook secret or signature",
      });
    }

    if (!req.rawBody) {
      return res.status(400).json({
        success: false,
        message: "Missing raw request body for webhook verification",
      });
    }

    const expected = crypto
      .createHmac("sha256", secret)
      .update(req.rawBody)
      .digest("hex");

    const sigBuf = Buffer.from(signature, "utf8");
    const expectedBuf = Buffer.from(expected, "utf8");

    if (
      sigBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expectedBuf)
    ) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid webhook signature" });
    }

    const event = req.body.event;
    if (event === "payment.captured") {
      const entity = req.body.payload?.payment?.entity;
      if (entity?.order_id) {
        const payment = await Payment.findOne({
          gatewayOrderId: entity.order_id,
        }).populate("client", "name email");
        if (payment && payment.status !== "paid") {
          payment.status = "paid";
          payment.gatewayTransactionId = entity.id || "";
          payment.platformFee = Math.round((entity.fee || 0) / 100);
          payment.netAmount = payment.amount - payment.platformFee;
          payment.paidAt = new Date();
          await payment.save();

          notifyPaymentReceived({
            clientName: payment.client?.name || "Client",
            clientEmail: payment.client?.email || "",
            amount: payment.amount,
            currency: payment.currency,
          });
        }
      }
    }

    res.status(200).json({ success: true });
  } catch (error) {
    next(error);
  }
};

// @desc    Download GST-style PDF invoice for a payment
// @route   GET /api/payments/:id/invoice
// @access  Private
const downloadInvoicePDF = async (req, res, next) => {
  try {
    const payment = await Payment.findOne({
      _id: req.params.id,
      therapist: req.therapist._id,
    }).populate("client", "name email");

    if (!payment) {
      return res
        .status(404)
        .json({ success: false, message: "Payment not found" });
    }

    streamInvoicePDF(res, {
      payment,
      therapist: req.therapist,
      client: payment.client,
    });
  } catch (error) {
    next(error);
  }
};
// @desc    Simulate a Razorpay test-mode payment capture (stub gateway)
// @route   POST /api/payments/:id/simulate-pay
// @access  Private
const simulateRazorpayPayment = async (req, res, next) => {
  try {
    const payment = await Payment.findOne({
      _id: req.params.id,
      therapist: req.therapist._id,
    }).populate("client", "name email");

    if (!payment) {
      return res
        .status(404)
        .json({ success: false, message: "Payment not found" });
    }

    if (payment.status === "paid") {
      return res
        .status(400)
        .json({ success: false, message: "Invoice is already paid" });
    }

    const fakeOrderId = `order_sim_${Date.now()}`;
    const fakePaymentId = `pay_sim_${Math.random().toString(36).slice(2, 10)}`;
    const platformFee = Math.round(payment.amount * 0.02 * 100) / 100; // simulated 2% fee

    payment.gatewayOrderId = fakeOrderId;
    payment.gatewayTransactionId = fakePaymentId;
    payment.platformFee = platformFee;
    payment.netAmount = Math.round((payment.amount - platformFee) * 100) / 100;
    payment.method = req.body.method || payment.method || "upi";
    payment.status = "paid";
    payment.paidAt = new Date();

    await payment.save();

    notifyPaymentReceived({
      clientName: payment.client?.name || "Client",
      clientEmail: payment.client?.email || "",
      amount: payment.amount,
      currency: payment.currency,
    });

    res.status(200).json({ success: true, payment });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPayments,
  getPaymentSummary,
  createPayment,
  updatePayment,
  deletePayment,
  createRazorpayOrder,
  handleRazorpayWebhook,
  downloadInvoicePDF,
  simulateRazorpayPayment,
};
