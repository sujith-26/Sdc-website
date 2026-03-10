import { Router } from 'express';
import {
  registerForEvent,
  getAllRegistrations,
  getRegistrationsByEvent,
  getRegistrationCounts,
  exportRegistrations,
  deleteRegistration,
  bulkDeleteRegistrations,
} from '../controllers/registrationController.js';
import protect from '../middleware/auth.js';
import { registrationRules } from '../utils/validators.js';

const router = Router();

router
  .route('/')
  .post(registrationRules, registerForEvent)
  .get(protect, getAllRegistrations);

router.get('/counts', getRegistrationCounts);
router.get('/export', protect, exportRegistrations);
router.post('/bulk-delete', protect, bulkDeleteRegistrations);
router.get('/event/:eventId', protect, getRegistrationsByEvent);
router.delete('/:id', protect, deleteRegistration);

export default router;
