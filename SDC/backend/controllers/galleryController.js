import Gallery from '../models/Gallery.js';
import { removeUploadedFile } from '../utils/fileCleanup.js';

// @desc    Get all gallery images
// @route   GET /api/gallery
// @access  Public
export const getGallery = async (_req, res, next) => {
  try {
    const images = await Gallery.find()
      .populate('event', 'title')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: images.length, data: images });
  } catch (error) {
    next(error);
  }
};

// @desc    Add gallery image
// @route   POST /api/gallery
// @access  Admin
export const addImage = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      return next(new Error('Image file is required'));
    }

    const imageData = {
      title: req.body.title,
      image: `/uploads/${req.file.filename}`,
      caption: req.body.caption || '',
      event: req.body.event || null,
    };

    const image = await Gallery.create(imageData);
    res.status(201).json({ success: true, data: image });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete gallery image
// @route   DELETE /api/gallery/:id
// @access  Admin
export const deleteImage = async (req, res, next) => {
  try {
    const image = await Gallery.findByIdAndDelete(req.params.id);
    if (!image) {
      res.status(404);
      return next(new Error('Image not found'));
    }
    removeUploadedFile(image.image);
    res.json({ success: true, message: 'Image deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Update gallery image
// @route   PUT /api/gallery/:id
// @access  Admin
export const updateImage = async (req, res, next) => {
  try {
    const updateData = {
      title: req.body.title,
      caption: req.body.caption || '',
      event: req.body.event || null,
    };
    if (req.file) {
      updateData.image = `/uploads/${req.file.filename}`;
    }

    const image = await Gallery.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!image) {
      res.status(404);
      return next(new Error('Image not found'));
    }

    res.json({ success: true, data: image });
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk delete gallery images
// @route   POST /api/gallery/bulk-delete
// @access  Admin
export const bulkDeleteImages = async (req, res, next) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      res.status(400);
      return next(new Error('Array of IDs is required'));
    }
    await Gallery.deleteMany({ _id: { $in: ids } });
    res.json({ success: true, message: `${ids.length} images deleted` });
  } catch (error) {
    next(error);
  }
};
