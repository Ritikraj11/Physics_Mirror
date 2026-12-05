const express = require('express');
const router = express.Router();
const {
  submitEnquiry,
  getEnquiries,
  updateEnquiryStatus,
  deleteEnquiry,
} = require('../controllers/enquiryController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', submitEnquiry);
router.get('/', protect, authorize('admin'), getEnquiries);
router.route('/:id')
  .put(protect, authorize('admin'), updateEnquiryStatus)
  .delete(protect, authorize('admin'), deleteEnquiry);

module.exports = router;

