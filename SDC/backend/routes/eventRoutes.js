import { Router } from 'express';
import {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  bulkDeleteEvents,
  getFeaturedEvent,
  toggleFeatured,
} from '../controllers/eventController.js';
import protect from '../middleware/auth.js';
import { uploadImage, optimizeImage } from '../middleware/upload.js';
import { eventRules } from '../utils/validators.js';

const router = Router();

router
  .route('/')
  .get(getEvents)
  .post(protect, uploadImage.single('image'), optimizeImage, eventRules, createEvent);

router.get('/featured', getFeaturedEvent);
router.post('/bulk-delete', protect, bulkDeleteEvents);
router.put('/:id/feature', protect, toggleFeatured);

router
  .route('/:id')
  .get(getEventById)
  .put(protect, uploadImage.single('image'), optimizeImage, updateEvent)
  .delete(protect, deleteEvent);

export default router;
