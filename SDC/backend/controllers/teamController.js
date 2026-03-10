import { validationResult } from 'express-validator';
import Team from '../models/Team.js';
import { removeUploadedFile } from '../utils/fileCleanup.js';

// @desc    Get all team members
// @route   GET /api/team
// @access  Public
export const getTeam = async (_req, res, next) => {
  try {
    const members = await Team.find().sort({ order: 1 });
    res.json({ success: true, count: members.length, data: members });
  } catch (error) {
    next(error);
  }
};

// @desc    Add team member
// @route   POST /api/team
// @access  Admin
export const addMember = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400);
      return next(new Error(errors.array().map((e) => e.msg).join(', ')));
    }

    const memberData = { ...req.body };
    if (req.file) {
      memberData.image = `/uploads/${req.file.filename}`;
    }

    const member = await Team.create(memberData);
    res.status(201).json({ success: true, data: member });
  } catch (error) {
    next(error);
  }
};

// @desc    Update team member
// @route   PUT /api/team/:id
// @access  Admin
export const updateMember = async (req, res, next) => {
  try {
    const updateData = { ...req.body };
    if (req.file) {
      updateData.image = `/uploads/${req.file.filename}`;
    }

    const member = await Team.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!member) {
      res.status(404);
      return next(new Error('Member not found'));
    }

    res.json({ success: true, data: member });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete team member
// @route   DELETE /api/team/:id
// @access  Admin
export const deleteMember = async (req, res, next) => {
  try {
    const member = await Team.findByIdAndDelete(req.params.id);
    if (!member) {
      res.status(404);
      return next(new Error('Member not found'));
    }
    removeUploadedFile(member.image);
    res.json({ success: true, message: 'Member removed' });
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk delete team members
// @route   POST /api/team/bulk-delete
// @access  Admin
export const bulkDeleteMembers = async (req, res, next) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      res.status(400);
      return next(new Error('Array of IDs is required'));
    }
    await Team.deleteMany({ _id: { $in: ids } });
    res.json({ success: true, message: `${ids.length} members deleted` });
  } catch (error) {
    next(error);
  }
};
