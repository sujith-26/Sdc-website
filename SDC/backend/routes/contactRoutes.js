import { Router } from 'express';
import {
  submitContact,
  getMessages,
  markAsRead,
  deleteMessage,
  replyToMessage,
  bulkDeleteMessages,
} from '../controllers/contactController.js';
import protect from '../middleware/auth.js';
import { contactRules } from '../utils/validators.js';

const router = Router();

router
  .route('/')
  .post(contactRules, submitContact)
  .get(protect, getMessages);

router.post('/bulk-delete', protect, bulkDeleteMessages);
router.patch('/:id/read', protect, markAsRead);
router.post('/:id/reply', protect, replyToMessage);
router.delete('/:id', protect, deleteMessage);

export default router;
