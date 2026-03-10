import Timeline from '../models/Timeline.js';

// @desc    Get all timeline entries
// @route   GET /api/timeline
// @access  Public
export const getTimeline = async (_req, res, next) => {
  try {
    const entries = await Timeline.find().sort({ date: -1 });
    res.json({ success: true, count: entries.length, data: entries });
  } catch (error) {
    next(error);
  }
};

// @desc    Create timeline entry
// @route   POST /api/timeline
// @access  Admin
export const createTimelineEntry = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (req.file) {
      data.image = `/uploads/${req.file.filename}`;
    }
    const entry = await Timeline.create(data);
    res.status(201).json({ success: true, data: entry });
  } catch (error) {
    next(error);
  }
};

// @desc    Update timeline entry
// @route   PUT /api/timeline/:id
// @access  Admin
export const updateTimelineEntry = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (req.file) {
      data.image = `/uploads/${req.file.filename}`;
    }
    const entry = await Timeline.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!entry) {
      res.status(404);
      return next(new Error('Timeline entry not found'));
    }
    res.json({ success: true, data: entry });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete timeline entry
// @route   DELETE /api/timeline/:id
// @access  Admin
export const deleteTimelineEntry = async (req, res, next) => {
  try {
    const entry = await Timeline.findByIdAndDelete(req.params.id);
    if (!entry) {
      res.status(404);
      return next(new Error('Timeline entry not found'));
    }
    res.json({ success: true, message: 'Timeline entry deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk delete timeline entries
// @route   POST /api/timeline/bulk-delete
// @access  Admin
export const bulkDeleteTimeline = async (req, res, next) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      res.status(400);
      return next(new Error('Array of IDs is required'));
    }
    await Timeline.deleteMany({ _id: { $in: ids } });
    res.json({ success: true, message: `${ids.length} entries deleted` });
  } catch (error) {
    next(error);
  }
};
