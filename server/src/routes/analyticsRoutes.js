import express from 'express';
import { body } from 'express-validator';
import {
  getAnalyticsOverview,
  getLiveVisitors,
  postHeartbeat
} from '../controllers/analyticsController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.post(
  '/heartbeat',
  [
    body('sessionId').trim().notEmpty().withMessage('sessionId is required.'),
    handleValidationErrors
  ],
  postHeartbeat
);

router.get('/live', getLiveVisitors);
router.get('/overview', requireAuth, requireRole('admin', 'staff'), getAnalyticsOverview);

export default router;
