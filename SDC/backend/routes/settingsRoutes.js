import express from 'express';
import protect from '../middleware/auth.js';
import { getMaintenanceStatus, toggleMaintenance } from '../controllers/settingsController.js';

const router = express.Router();

router.route('/maintenance')
  .get(getMaintenanceStatus)
  .put(protect, toggleMaintenance);

export default router;
