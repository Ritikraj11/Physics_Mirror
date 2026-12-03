const express = require('express');
const router = express.Router();
const {
  getPayments,
  collectFee,
  getMyPayments,
  deletePayment,
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/me', protect, getMyPayments);

router.route('/')
  .get(protect, authorize('admin', 'faculty'), getPayments)
  .post(protect, authorize('admin', 'faculty'), collectFee);

router.delete('/:id', protect, authorize('admin'), deletePayment);

module.exports = router;


