const Topper = require('../models/Topper');

// @desc    Get all topper students for landing page carousel & admin
// @route   GET /api/toppers
// @access  Public
const getToppers = async (req, res, next) => {
  try {
    const toppers = await Topper.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: toppers.length, data: toppers });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a topper student
// @route   POST /api/toppers
// @access  Private (Admin only)
const createTopper = async (req, res, next) => {
  try {
    const { name, rollNumber, photo, rankOrScore, examOrBatch, year } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ success: false, message: 'Please provide topper student name' });
    }
    if (!rollNumber || !String(rollNumber).trim()) {
      return res.status(400).json({ success: false, message: 'Please provide roll number' });
    }

    const topper = await Topper.create({
      name: String(name).trim(),
      rollNumber: String(rollNumber).trim(),
      photo: photo || '',
      rankOrScore: rankOrScore ? String(rankOrScore).trim() : '',
      examOrBatch: examOrBatch ? String(examOrBatch).trim() : '',
      year: year ? String(year).trim() : new Date().getFullYear().toString(),
    });

    res.status(201).json({
      success: true,
      data: topper,
      message: 'Topper student added successfully!',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a topper student
// @route   PUT /api/toppers/:id
// @access  Private (Admin only)
const updateTopper = async (req, res, next) => {
  try {
    const topper = await Topper.findById(req.params.id);
    if (!topper) {
      return res.status(404).json({ success: false, message: 'Topper record not found' });
    }

    const { name, rollNumber, photo, rankOrScore, examOrBatch, year } = req.body;

    if (name !== undefined) {
      if (!String(name).trim()) {
        return res.status(400).json({ success: false, message: 'Topper name cannot be empty' });
      }
      topper.name = String(name).trim();
    }
    if (rollNumber !== undefined) {
      if (!String(rollNumber).trim()) {
        return res.status(400).json({ success: false, message: 'Roll number cannot be empty' });
      }
      topper.rollNumber = String(rollNumber).trim();
    }
    if (photo !== undefined) topper.photo = photo;
    if (rankOrScore !== undefined) topper.rankOrScore = String(rankOrScore).trim();
    if (examOrBatch !== undefined) topper.examOrBatch = String(examOrBatch).trim();
    if (year !== undefined) topper.year = String(year).trim();

    await topper.save();

    res.status(200).json({
      success: true,
      data: topper,
      message: 'Topper student updated successfully!',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a topper student
// @route   DELETE /api/toppers/:id
// @access  Private (Admin only)
const deleteTopper = async (req, res, next) => {
  try {
    const topper = await Topper.findById(req.params.id);
    if (!topper) {
      return res.status(404).json({ success: false, message: 'Topper record not found' });
    }

    await topper.deleteOne();
    res.status(200).json({ success: true, message: 'Topper student deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getToppers,
  createTopper,
  updateTopper,
  deleteTopper,
};
