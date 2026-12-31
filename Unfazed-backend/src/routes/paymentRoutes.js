const express = require('express');
const {
  getPayments,
  getPaymentSummary,
  createPayment,
  updatePayment,
  deletePayment,
} = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All payment routes are private to the authenticated therapist
router.use(protect);

// Keep /summary above /:id
router.get('/summary', getPaymentSummary);
router.route('/').get(getPayments).post(createPayment);
router.route('/:id').put(updatePayment).delete(deletePayment);

module.exports = router;