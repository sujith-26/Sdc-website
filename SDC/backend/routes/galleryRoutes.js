import { Router } from 'express';
import {
  getGallery,
  addImage,
  deleteImage,
  updateImage,
  bulkDeleteImages,
} from '../controllers/galleryController.js';
import protect from '../middleware/auth.js';
import { uploadImage, optimizeImage } from '../middleware/upload.js';

const router = Router();

router
  .route('/')
  .get(getGallery)
  .post(protect, uploadImage.single('image'), optimizeImage, addImage);

router.post('/bulk-delete', protect, bulkDeleteImages);

router
  .route('/:id')
  .put(protect, uploadImage.single('image'), optimizeImage, updateImage)
  .delete(protect, deleteImage);

export default router;
