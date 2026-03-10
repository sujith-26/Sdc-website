import { Router } from 'express';
import { getClubInfo, updateClubInfo } from '../controllers/clubInfoController.js';
import protect from '../middleware/auth.js';
import { uploadImage, optimizeImage } from '../middleware/upload.js';

const router = Router();

router
  .route('/')
  .get(getClubInfo)
  .put(protect, uploadImage.single('logo'), optimizeImage, updateClubInfo);

export default router;
