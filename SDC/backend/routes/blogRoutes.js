import { Router } from 'express';
import {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  bulkDeletePosts,
} from '../controllers/blogController.js';
import protect from '../middleware/auth.js';
import { uploadImage, optimizeImage } from '../middleware/upload.js';
import { blogRules } from '../utils/validators.js';

const router = Router();

router
  .route('/')
  .get(getPosts)
  .post(protect, uploadImage.single('thumbnail'), optimizeImage, blogRules, createPost);

router.post('/bulk-delete', protect, bulkDeletePosts);

router
  .route('/:id')
  .get(getPostById)
  .put(protect, uploadImage.single('thumbnail'), optimizeImage, updatePost)
  .delete(protect, deletePost);

export default router;
