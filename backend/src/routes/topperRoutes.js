const express = require('express');
const router = express.Router();
const {
  getToppers,
  createTopper,
  updateTopper,
  deleteTopper,
} = require('../controllers/topperController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(getToppers)
  .post(protect, authorize('admin'), createTopper);

router.route('/:id')
  .put(protect, authorize('admin'), updateTopper)
  .delete(protect, authorize('admin'), deleteTopper);

module.exports = router;
