const express = require("express");
const {
  getPayments,
  getPaymentSummary,
  createPayment,
  updatePayment,
  deletePayment,
  createRazorpayOrder,
  handleRazorpayWebhook,
  downloadInvoicePDF,
  simulateRazorpayPayment,
} = require("../controllers/paymentController");
const { protect } = require("../middleware/authMiddleware");
const { requireFeature } = require("../middleware/entitlementMiddleware");

const router = express.Router();

// Public Razorpay webhook (verified via HMAC signature)
router.post("/webhook", handleRazorpayWebhook);

// All routes below are private to the authenticated therapist
router.use(protect);

router.get("/summary", getPaymentSummary);
router.route("/").get(getPayments).post(createPayment);
router.route("/:id").put(updatePayment).delete(deletePayment);
router.post("/:id/create-order", createRazorpayOrder);
router.get("/:id/invoice", requireFeature("pdfInvoices"), downloadInvoicePDF);
if (process.env.NODE_ENV !== "production") {
  router.post("/:id/simulate-pay", simulateRazorpayPayment);
}

module.exports = router;
