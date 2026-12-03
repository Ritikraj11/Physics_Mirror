const EventMedia = require('../models/EventMedia');

const extractYouTubeId = (url = '') => {
  const trimmed = String(url).trim();
  if (!trimmed) return '';
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
    /[?&]v=([a-zA-Z0-9_-]{11})/,
  ];
  for (const regex of patterns) {
    const match = trimmed.match(regex);
    if (match && match[1]) return match[1];
  }
  return '';
};

// @desc    Get all event pictures, videos & YouTube links for Main Website & Portals
// @route   GET /api/events
// @access  Public
const getEventMedia = async (req, res, next) => {
  try {
    const { mediaType } = req.query;
    const query = {};
    if (mediaType && ['image', 'video', 'youtube'].includes(mediaType)) {
      query.mediaType = mediaType;
    }

    const items = await EventMedia.find(query).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: items.length, data: items });
  } catch (error) {
    next(error);
  }
};

// @desc    Post an event picture, video, or YouTube video link
// @route   POST /api/events
// @access  Private (Admin & Faculty)
const createEventMedia = async (req, res, next) => {
  try {
    const { title, description, mediaType, mediaData, youtubeUrl, category, eventDate } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide a title for the post' });
    }

    if (!['image', 'video', 'youtube'].includes(mediaType)) {
      return res.status(400).json({ success: false, message: 'Invalid media type' });
    }

    let youtubeEmbedId = '';
    if (mediaType === 'youtube') {
      youtubeEmbedId = extractYouTubeId(youtubeUrl);
      if (!youtubeEmbedId) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid YouTube video URL (e.g. https://www.youtube.com/watch?v=... or https://youtu.be/...)',
        });
      }
    } else if (!mediaData || !String(mediaData).trim()) {
      return res.status(400).json({
        success: false,
        message: `Please upload or provide a valid ${mediaType} file/URL`,
      });
    }

    const item = await EventMedia.create({
      title: title.trim(),
      description: description ? description.trim() : '',
      mediaType,
      mediaData: mediaType === 'youtube' ? '' : mediaData,
      youtubeUrl: mediaType === 'youtube' ? youtubeUrl.trim() : '',
      youtubeEmbedId,
      category: category || 'Campus Event',
      eventDate: eventDate || new Date(),
      postedBy: req.user?._id,
      postedByName: req.user?.name || 'Admin Desk',
      postedByRole: req.user?.role === 'faculty' ? 'faculty' : 'admin',
    });

    res.status(201).json({
      success: true,
      data: item,
      message: 'Event media posted to main website successfully!',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an event picture, video, or YouTube post
// @route   PUT /api/events/:id
// @access  Private (Admin only)
const updateEventMedia = async (req, res, next) => {
  try {
    const item = await EventMedia.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Event media post not found' });
    }

    const { title, description, mediaType, mediaData, youtubeUrl, category, eventDate } = req.body;

    if (title !== undefined) {
      if (!String(title).trim()) {
        return res.status(400).json({ success: false, message: 'Title cannot be empty' });
      }
      item.title = String(title).trim();
    }
    if (description !== undefined) item.description = String(description).trim();
    if (category !== undefined) item.category = category || 'Campus Event';
    if (eventDate !== undefined) item.eventDate = eventDate;

    const nextType = mediaType || item.mediaType;
    if (!['image', 'video', 'youtube'].includes(nextType)) {
      return res.status(400).json({ success: false, message: 'Invalid media type' });
    }
    item.mediaType = nextType;

    if (nextType === 'youtube') {
      const nextUrl = youtubeUrl !== undefined ? youtubeUrl : item.youtubeUrl;
      const embedId = extractYouTubeId(nextUrl);
      if (!embedId) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid YouTube video URL',
        });
      }
      item.youtubeUrl = String(nextUrl).trim();
      item.youtubeEmbedId = embedId;
      item.mediaData = '';
    } else {
      const nextData = mediaData !== undefined ? mediaData : item.mediaData;
      if (!nextData || !String(nextData).trim()) {
        return res.status(400).json({
          success: false,
          message: `Please provide a valid ${nextType} file/URL`,
        });
      }
      item.mediaData = nextData;
      item.youtubeUrl = '';
      item.youtubeEmbedId = '';
    }

    await item.save();

    res.status(200).json({
      success: true,
      data: item,
      message: 'Event post updated successfully!',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an event picture, video, or YouTube post
// @route   DELETE /api/events/:id
// @access  Private (Admin only)
const deleteEventMedia = async (req, res, next) => {
  try {
    const item = await EventMedia.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Event media post not found' });
    }

    await item.deleteOne();
    res.status(200).json({ success: true, message: 'Event post deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEventMedia,
  createEventMedia,
  updateEventMedia,
  deleteEventMedia,
};
