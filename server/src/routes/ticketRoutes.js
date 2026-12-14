import express from 'express';
import { body, param } from 'express-validator';
import mongoose from 'mongoose';
import {
  adminOverview,
  create,
  getOne,
  getStats,
  getTickets,
  patchReroute,
  patchStatus,
  postComment,
  postVerifyResolution
} from '../controllers/ticketController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';

const router = express.Router();

const validateObjectId = param('id')
  .custom((val) => mongoose.isValidObjectId(val))
  .withMessage('Invalid ticket ID format.');

router.get('/stats', requireAuth, getStats);
router.get('/admin/overview', requireAuth, requireRole('admin'), adminOverview);
router.get('/', requireAuth, getTickets);

router.post(
  '/',
  requireAuth,
  [
    body('departmentName').trim().notEmpty().withMessage('Target department is required.'),
    body('originalMessage').trim().notEmpty().withMessage('Issue description is required.'),
    body('summary').trim().notEmpty().withMessage('Summary is required.'),
    handleValidationErrors
  ],
  create
);

router.get('/:id', requireAuth, getOne);

router.patch(
  '/:id/status',
  requireAuth,
  requireRole('staff', 'admin'),
  [
    validateObjectId,
    body('status')
      .optional()
      .isIn(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'ESCALATED'])
      .withMessage('Invalid status value.'),
    handleValidationErrors
  ],
  patchStatus
);

router.patch(
  '/:id/reroute',
  requireAuth,
  requireRole('staff', 'admin'),
  [
    validateObjectId,
    body('departmentName').trim().notEmpty().withMessage('Target department name is required.'),
    handleValidationErrors
  ],
  patchReroute
);

router.post(
  '/:id/comments',
  requireAuth,
  [
    validateObjectId,
    body('message').trim().notEmpty().withMessage('Comment message cannot be empty.'),
    handleValidationErrors
  ],
  postComment
);

router.post(
  '/:id/verify-resolution',
  requireAuth,
  [
    validateObjectId,
    body('resolved').isBoolean().withMessage('Resolved confirmation flag must be boolean.'),
    handleValidationErrors
  ],
  postVerifyResolution
);

export default router;
