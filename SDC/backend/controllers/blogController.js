import { validationResult } from 'express-validator';
import Blog from '../models/Blog.js';
import { removeUploadedFile } from '../utils/fileCleanup.js';

// @desc    Get all published blog posts (with optional pagination)
// @route   GET /api/blog?page=1&limit=12&search=keyword
// @access  Public
export const getPosts = async (req, res, next) => {
  try {
    const { page, limit, search } = req.query;
    const filter = req.query.all === 'true' ? {} : { isPublished: true };

    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: regex }, { content: regex }, { tags: regex }];
    }

    if (!page && !limit) {
      const posts = await Blog.find(filter).sort({ createdAt: -1 });
      return res.json({ success: true, count: posts.length, data: posts });
    }

    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [posts, total] = await Promise.all([
      Blog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Blog.countDocuments(filter),
    ]);

    res.json({
      success: true,
      count: posts.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      data: posts,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single blog post
// @route   GET /api/blog/:id
// @access  Public
export const getPostById = async (req, res, next) => {
  try {
    const post = await Blog.findById(req.params.id);
    if (!post) {
      res.status(404);
      return next(new Error('Blog post not found'));
    }
    res.json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
};

// @desc    Create blog post
// @route   POST /api/blog
// @access  Admin
export const createPost = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400);
      return next(new Error(errors.array().map((e) => e.msg).join(', ')));
    }

    const postData = { ...req.body };
    if (req.file) {
      postData.thumbnail = `/uploads/${req.file.filename}`;
    }

    const post = await Blog.create(postData);
    res.status(201).json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
};

// @desc    Update blog post
// @route   PUT /api/blog/:id
// @access  Admin
export const updatePost = async (req, res, next) => {
  try {
    const updateData = { ...req.body };
    if (req.file) {
      updateData.thumbnail = `/uploads/${req.file.filename}`;
    }

    const post = await Blog.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!post) {
      res.status(404);
      return next(new Error('Blog post not found'));
    }

    res.json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete blog post
// @route   DELETE /api/blog/:id
// @access  Admin
export const deletePost = async (req, res, next) => {
  try {
    const post = await Blog.findByIdAndDelete(req.params.id);
    if (!post) {
      res.status(404);
      return next(new Error('Blog post not found'));
    }
    removeUploadedFile(post.thumbnail);
    res.json({ success: true, message: 'Blog post deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk delete blog posts
// @route   POST /api/blog/bulk-delete
// @access  Admin
export const bulkDeletePosts = async (req, res, next) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      res.status(400);
      return next(new Error('Array of IDs is required'));
    }
    await Blog.deleteMany({ _id: { $in: ids } });
    res.json({ success: true, message: `${ids.length} posts deleted` });
  } catch (error) {
    next(error);
  }
};
