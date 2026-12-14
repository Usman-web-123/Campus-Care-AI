import express from 'express';
import { param } from 'express-validator';
import mongoose from 'mongoose';
import {
  getNotifications,
  readAllNotifications,
  readNotification
} from '../controllers/notificationController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.get('/', requireAuth, getNotifications);
router.patch('/read-all', requireAuth, readAllNotifications);
router.patch(
  '/:id/read',
  requireAuth,
  [
    param('id')
      .custom((val) => mongoose.isValidObjectId(val))
      .withMessage('Invalid notification ID.'),
    handleValidationErrors
  ],
  readNotification
);

export default router;
