import express from 'express';
import { body } from 'express-validator';
import protect from '../middleware/auth.js';
import {
  getAnnouncements,
  getAnnouncementById,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  bulkDeleteAnnouncements,
} from '../controllers/announcementController.js';

const router = express.Router();

const announcementRules = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
];

router.route('/')
  .get(getAnnouncements)
  .post(protect, announcementRules, createAnnouncement);

router.post('/bulk-delete', protect, bulkDeleteAnnouncements);

router.route('/:id')
  .get(getAnnouncementById)
  .put(protect, updateAnnouncement)
  .delete(protect, deleteAnnouncement);

export default router;
