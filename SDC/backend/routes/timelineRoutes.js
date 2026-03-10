import { Router } from 'express';
import {
  getTimeline,
  createTimelineEntry,
  updateTimelineEntry,
  deleteTimelineEntry,
  bulkDeleteTimeline,
} from '../controllers/timelineController.js';
import protect from '../middleware/auth.js';
import { uploadImage, optimizeImage } from '../middleware/upload.js';

const router = Router();

router
  .route('/')
  .get(getTimeline)
  .post(protect, uploadImage.single('image'), optimizeImage, createTimelineEntry);

router.post('/bulk-delete', protect, bulkDeleteTimeline);

router
  .route('/:id')
  .put(protect, uploadImage.single('image'), optimizeImage, updateTimelineEntry)
  .delete(protect, deleteTimelineEntry);

export default router;
