import ClubInfo from '../models/ClubInfo.js';

// @desc    Get club info (single document)
// @route   GET /api/club-info
// @access  Public
export const getClubInfo = async (_req, res, next) => {
  try {
    const info = await ClubInfo.findOne();
    if (!info) {
      return res.json({ success: true, data: null });
    }
    res.json({ success: true, data: info });
  } catch (error) {
    next(error);
  }
};

// @desc    Update club info (upsert)
// @route   PUT /api/club-info
// @access  Admin
export const updateClubInfo = async (req, res, next) => {
  try {
    const updateData = { ...req.body };
    if (req.file) {
      updateData.logo = `/uploads/${req.file.filename}`;
    }
    // Parse JSON strings for nested objects from FormData
    if (typeof updateData.socialLinks === 'string') {
      updateData.socialLinks = JSON.parse(updateData.socialLinks);
    }
    if (typeof updateData.stats === 'string') {
      updateData.stats = JSON.parse(updateData.stats);
    }

    let info = await ClubInfo.findOne();
    if (info) {
      info = await ClubInfo.findByIdAndUpdate(info._id, updateData, {
        new: true,
        runValidators: true,
      });
    } else {
      info = await ClubInfo.create(updateData);
    }

    res.json({ success: true, data: info });
  } catch (error) {
    next(error);
  }
};
