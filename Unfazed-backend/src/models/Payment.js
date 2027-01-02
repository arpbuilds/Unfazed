const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    therapist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Therapist",
      required: true,
      index: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: [true, "Client reference is required"],
      index: true,
    },
    session: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Session",
      default: null,
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [1, "Amount must be greater than 0"],
    },
    currency: {
      type: String,
      default: "INR",
      uppercase: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },
    method: {
      type: String,
      enum: ["upi", "card", "netbanking", "bank_transfer", "cash", "razorpay"],
      default: "upi",
    },
    description: {
      type: String,
      trim: true,
      default: "Therapy Session",
    },
    paidAt: {
      type: Date,
      default: null,
    },
    transactionRef: {
      type: String,
      trim: true,
      default: "",
    },
    gatewayOrderId: { type: String, default: "" },
    gatewayTransactionId: { type: String, default: "" },
    platformFee: { type: Number, default: 0 },
    netAmount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Payment", paymentSchema);
