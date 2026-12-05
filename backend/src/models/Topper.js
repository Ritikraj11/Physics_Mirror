const mongoose = require('mongoose');

const topperSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Topper student name is required'],
      trim: true,
    },
    rollNumber: {
      type: String,
      required: [true, 'Roll number is required'],
      trim: true,
    },
    photo: {
      type: String,
      default: '',
    },
    rankOrScore: {
      type: String,
      default: '',
      trim: true,
    },
    examOrBatch: {
      type: String,
      default: '',
      trim: true,
    },
    year: {
      type: String,
      default: new Date().getFullYear().toString(),
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Topper', topperSchema);
