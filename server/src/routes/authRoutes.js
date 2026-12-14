import express from 'express';
import { body } from 'express-validator';
import { getMe, login, register, updateProfile } from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.post(
  '/register',
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required.'),
    body('studentId').trim().notEmpty().withMessage('Student ID is required.'),
    body('email').trim().isEmail().withMessage('Valid university email is required.'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
    body('confirmPassword')
      .custom((value, { req }) => value === req.body.password)
      .withMessage('Passwords do not match.'),
    handleValidationErrors
  ],
  register
);

router.post(
  '/login',
  [
    body('identifier').trim().notEmpty().withMessage('University email or Student ID is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
    handleValidationErrors
  ],
  login
);

router.get('/me', requireAuth, getMe);

router.patch(
  '/profile',
  requireAuth,
  [
    body('newPassword')
      .optional({ values: 'falsy' })
      .isLength({ min: 6 })
      .withMessage('New password must be at least 6 characters.'),
    handleValidationErrors
  ],
  updateProfile
);

export default router;
