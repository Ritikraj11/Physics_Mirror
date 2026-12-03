const mongoose = require('mongoose');

const eventMediaSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event or video title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    mediaType: {
      type: String,
      enum: ['image', 'video', 'youtube'],
      required: [true, 'Media type is required'],
    },
    mediaData: {
      type: String,
      default: '',
    },
    youtubeUrl: {
      type: String,
      default: '',
      trim: true,
    },
    youtubeEmbedId: {
      type: String,
      default: '',
      trim: true,
    },
    category: {
      type: String,
      default: 'Campus Event',
      trim: true,
    },
    eventDate: {
      type: Date,
      default: Date.now,
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    postedByName: {
      type: String,
      default: 'Admin Desk',
    },
    postedByRole: {
      type: String,
      enum: ['admin', 'faculty'],
      default: 'admin',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('EventMedia', eventMediaSchema);
