import { validationResult } from 'express-validator';
import Resource from '../models/Resource.js';

// @desc    Get all resources (with optional pagination & filtering)
// @route   GET /api/resources?page=1&limit=12&category=notes&search=keyword
// @access  Public
export const getResources = async (req, res, next) => {
  try {
    const { page, limit, category, search } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    if (!page && !limit) {
      const resources = await Resource.find(filter).sort({ createdAt: -1 });
      return res.json({ success: true, count: resources.length, data: resources });
    }

    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [resources, total] = await Promise.all([
      Resource.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Resource.countDocuments(filter),
    ]);

    res.json({
      success: true,
      count: resources.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      data: resources,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add resource
// @route   POST /api/resources
// @access  Admin
export const addResource = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400);
      return next(new Error(errors.array().map((e) => e.msg).join(', ')));
    }

    const resourceData = { ...req.body };
    if (req.file) {
      resourceData.fileUrl = `/uploads/${req.file.filename}`;
    }

    if (!resourceData.fileUrl) {
      res.status(400);
      return next(new Error('File or URL is required'));
    }

    const resource = await Resource.create(resourceData);
    res.status(201).json({ success: true, data: resource });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete resource
// @route   DELETE /api/resources/:id
// @access  Admin
export const deleteResource = async (req, res, next) => {
  try {
    const resource = await Resource.findByIdAndDelete(req.params.id);
    if (!resource) {
      res.status(404);
      return next(new Error('Resource not found'));
    }
    res.json({ success: true, message: 'Resource deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Update resource
// @route   PUT /api/resources/:id
// @access  Admin
export const updateResource = async (req, res, next) => {
  try {
    const updateData = { ...req.body };
    if (req.file) {
      updateData.fileUrl = `/uploads/${req.file.filename}`;
    }

    const resource = await Resource.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!resource) {
      res.status(404);
      return next(new Error('Resource not found'));
    }

    res.json({ success: true, data: resource });
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk delete resources
// @route   POST /api/resources/bulk-delete
// @access  Admin
export const bulkDeleteResources = async (req, res, next) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      res.status(400);
      return next(new Error('Array of IDs is required'));
    }
    await Resource.deleteMany({ _id: { $in: ids } });
    res.json({ success: true, message: `${ids.length} resources deleted` });
  } catch (error) {
    next(error);
  }
};
