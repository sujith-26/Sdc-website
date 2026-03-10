import { Router } from 'express';
import {
  getResources,
  addResource,
  deleteResource,
  updateResource,
  bulkDeleteResources,
} from '../controllers/resourceController.js';
import protect from '../middleware/auth.js';
import { uploadFile } from '../middleware/upload.js';
import { resourceRules } from '../utils/validators.js';

const router = Router();

router
  .route('/')
  .get(getResources)
  .post(protect, uploadFile.single('file'), resourceRules, addResource);

router.post('/bulk-delete', protect, bulkDeleteResources);

router
  .route('/:id')
  .put(protect, uploadFile.single('file'), updateResource)
  .delete(protect, deleteResource);

export default router;
