import express from 'express';
import protect from '../middleware/auth.js';
import { exportCollection, exportFullBackup } from '../controllers/exportController.js';

const router = express.Router();

router.get('/backup/all', protect, exportFullBackup);
router.get('/:collection', protect, exportCollection);

export default router;
