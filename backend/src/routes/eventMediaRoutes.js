const express = require('express');
const router = express.Router();
const {
  getEventMedia,
  createEventMedia,
  updateEventMedia,
  deleteEventMedia,
} = require('../controllers/eventMediaController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(getEventMedia)
  .post(protect, authorize('admin', 'faculty'), createEventMedia);

router.route('/:id')
  .put(protect, authorize('admin'), updateEventMedia)
  .delete(protect, authorize('admin'), deleteEventMedia);

module.exports = router;
