import express from 'express';
import { body, param } from 'express-validator';
import mongoose from 'mongoose';
import {
  addDeadline,
  analyzePolicy,
  campusPulse,
  checkEligibility,
  eligibilityRules,
  getDeadlines,
  getPolicies,
  getResources,
  patchResource,
  removeDeadline,
  removeResourceBooking,
  reserveResource
} from '../controllers/intelligenceController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';

const router = express.Router();

// 1. Campus Pulse
router.get('/pulse', requireAuth, campusPulse);

// 2. Smart Eligibility Checker
router.get('/eligibility/rules', requireAuth, eligibilityRules);
router.post(
  '/eligibility/check',
  requireAuth,
  [
    body('serviceKey').trim().notEmpty().withMessage('Service selection is required.'),
    handleValidationErrors
  ],
  checkEligibility
);

// 3. Policy Change Impact Analyzer
router.get('/policies', requireAuth, getPolicies);
router.post(
  '/policies/analyze',
  requireAuth,
  [
    body('title').trim().notEmpty().withMessage('Policy title is required.'),
    body('oldPolicyText').trim().notEmpty().withMessage('Previous policy text is required.'),
    body('newPolicyText').trim().notEmpty().withMessage('Updated policy text is required.'),
    handleValidationErrors
  ],
  analyzePolicy
);

// 4. Deadline Conflict Detector
router.get('/deadlines', requireAuth, getDeadlines);
router.post(
  '/deadlines',
  requireAuth,
  [
    body('title').trim().notEmpty().withMessage('Event title is required.'),
    body('eventType').isIn(['EXAM', 'ASSIGNMENT', 'EVENT', 'FEE_DEADLINE']).withMessage('Invalid event type.'),
    body('startTime').notEmpty().withMessage('Start time is required.'),
    body('endTime').notEmpty().withMessage('End time is required.'),
    handleValidationErrors
  ],
  addDeadline
);
router.delete(
  '/deadlines/:id',
  requireAuth,
  [
    param('id').custom((v) => mongoose.isValidObjectId(v)).withMessage('Invalid event ID.'),
    handleValidationErrors
  ],
  removeDeadline
);

// 6. Campus Resource Intelligence
router.get('/resources', requireAuth, getResources);
router.post(
  '/resources/:id/book',
  requireAuth,
  [
    param('id').custom((v) => mongoose.isValidObjectId(v)).withMessage('Invalid resource ID.'),
    handleValidationErrors
  ],
  reserveResource
);
router.delete(
  '/resources/:id/bookings/:bookingId',
  requireAuth,
  [
    param('id').custom((v) => mongoose.isValidObjectId(v)).withMessage('Invalid resource ID.'),
    param('bookingId').custom((v) => mongoose.isValidObjectId(v)).withMessage('Invalid booking ID.'),
    handleValidationErrors
  ],
  removeResourceBooking
);
router.patch(
  '/resources/:id/status',
  requireAuth,
  requireRole('staff', 'admin'),
  [
    param('id').custom((v) => mongoose.isValidObjectId(v)).withMessage('Invalid resource ID.'),
    handleValidationErrors
  ],
  patchResource
);

export default router;
