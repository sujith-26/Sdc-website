import { validationResult } from 'express-validator';
import Announcement from '../models/Announcement.js';

// @desc    Get active announcements (public)
// @route   GET /api/announcements
// @access  Public
export const getAnnouncements = async (req, res, next) => {
  try {
    const filter = req.query.all === 'true'
      ? {}
      : { isActive: true, $or: [{ expiryDate: null }, { expiryDate: { $gte: new Date() } }] };
    const announcements = await Announcement.find(filter).sort({ isPinned: -1, priority: -1, createdAt: -1 });
    res.json({ success: true, count: announcements.length, data: announcements });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single announcement
// @route   GET /api/announcements/:id
// @access  Public
export const getAnnouncementById = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      res.status(404);
      return next(new Error('Announcement not found'));
    }
    res.json({ success: true, data: announcement });
  } catch (error) {
    next(error);
  }
};

// @desc    Create announcement
// @route   POST /api/announcements
// @access  Admin
export const createAnnouncement = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400);
      return next(new Error(errors.array().map((e) => e.msg).join(', ')));
    }
    const announcement = await Announcement.create(req.body);
    res.status(201).json({ success: true, data: announcement });
  } catch (error) {
    next(error);
  }
};

// @desc    Update announcement
// @route   PUT /api/announcements/:id
// @access  Admin
export const updateAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!announcement) {
      res.status(404);
      return next(new Error('Announcement not found'));
    }
    res.json({ success: true, data: announcement });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete announcement
// @route   DELETE /api/announcements/:id
// @access  Admin
export const deleteAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id);
    if (!announcement) {
      res.status(404);
      return next(new Error('Announcement not found'));
    }
    res.json({ success: true, message: 'Announcement deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk delete announcements
// @route   POST /api/announcements/bulk-delete
// @access  Admin
export const bulkDeleteAnnouncements = async (req, res, next) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      res.status(400);
      return next(new Error('Array of IDs is required'));
    }
    await Announcement.deleteMany({ _id: { $in: ids } });
    res.json({ success: true, message: `${ids.length} announcements deleted` });
  } catch (error) {
    next(error);
  }
};
