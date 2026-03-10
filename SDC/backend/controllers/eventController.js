import { validationResult } from 'express-validator';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import { removeUploadedFile } from '../utils/fileCleanup.js';

// @desc    Get all events (with optional pagination & filtering)
// @route   GET /api/events?page=1&limit=12&category=workshop&search=keyword&upcoming=true
// @access  Public
export const getEvents = async (req, res, next) => {
  try {
    const { page, limit, category, search, upcoming } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }
    if (upcoming === 'true') filter.date = { $gte: new Date() };
    else if (upcoming === 'false') filter.date = { $lt: new Date() };

    // If no pagination params, return all (backward compat)
    if (!page && !limit) {
      const events = await Event.find(filter).sort({ date: -1 });
      return res.json({ success: true, count: events.length, data: events });
    }

    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [events, total] = await Promise.all([
      Event.find(filter).sort({ date: -1 }).skip(skip).limit(limitNum),
      Event.countDocuments(filter),
    ]);

    res.json({
      success: true,
      count: events.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      data: events,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get featured event
// @route   GET /api/events/featured
// @access  Public
export const getFeaturedEvent = async (req, res, next) => {
  try {
    const event = await Event.findOne({ isFeatured: true, isActive: true }).sort({ date: -1 });
    res.json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle featured status (only one event can be featured)
// @route   PUT /api/events/:id/feature
// @access  Admin
export const toggleFeatured = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      res.status(404);
      return next(new Error('Event not found'));
    }
    // If making this featured, un-feature all others first
    if (!event.isFeatured) {
      await Event.updateMany({}, { isFeatured: false });
    }
    event.isFeatured = !event.isFeatured;
    await event.save();
    res.json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
export const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      res.status(404);
      return next(new Error('Event not found'));
    }
    res.json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

// @desc    Create event
// @route   POST /api/events
// @access  Admin
export const createEvent = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400);
      return next(new Error(errors.array().map((e) => e.msg).join(', ')));
    }

    const eventData = { ...req.body };
    if (req.file) {
      eventData.image = `/uploads/${req.file.filename}`;
    }

    const event = await Event.create(eventData);
    res.status(201).json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Admin
export const updateEvent = async (req, res, next) => {
  try {
    const updateData = { ...req.body };
    if (req.file) {
      updateData.image = `/uploads/${req.file.filename}`;
      // Remove old image
      const old = await Event.findById(req.params.id).select('image').lean();
      if (old?.image) removeUploadedFile(old.image);
    }

    const event = await Event.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!event) {
      res.status(404);
      return next(new Error('Event not found'));
    }

    res.json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Admin
export const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      res.status(404);
      return next(new Error('Event not found'));
    }
    // Clean up image and cascade-delete registrations
    removeUploadedFile(event.image);
    await Registration.deleteMany({ event: event._id });
    res.json({ success: true, message: 'Event deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk delete events
// @route   POST /api/events/bulk-delete
// @access  Admin
export const bulkDeleteEvents = async (req, res, next) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      res.status(400);
      return next(new Error('Array of IDs is required'));
    }
    await Event.deleteMany({ _id: { $in: ids } });
    res.json({ success: true, message: `${ids.length} events deleted` });
  } catch (error) {
    next(error);
  }
};
