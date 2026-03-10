import { Router } from 'express';
import {
  getTeam,
  addMember,
  updateMember,
  deleteMember,
  bulkDeleteMembers,
} from '../controllers/teamController.js';
import protect from '../middleware/auth.js';
import { uploadImage, optimizeImage } from '../middleware/upload.js';
import { teamRules } from '../utils/validators.js';

const router = Router();

router
  .route('/')
  .get(getTeam)
  .post(protect, uploadImage.single('image'), optimizeImage, teamRules, addMember);

router.post('/bulk-delete', protect, bulkDeleteMembers);

router
  .route('/:id')
  .put(protect, uploadImage.single('image'), optimizeImage, updateMember)
  .delete(protect, deleteMember);

export default router;
