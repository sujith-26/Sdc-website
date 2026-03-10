import { Router } from 'express';
import {
  markAttendance,
  issueCertificates,
  getCertificate,
  lookupCertificates,
} from '../controllers/certificateController.js';
import protect from '../middleware/auth.js';

const router = Router();

// Admin endpoints
router.put('/attendance', protect, markAttendance);
router.put('/issue-certificates', protect, issueCertificates);

// Public endpoints
router.get('/certificates/lookup', lookupCertificates);
router.get('/certificate/:id', getCertificate);

export default router;
