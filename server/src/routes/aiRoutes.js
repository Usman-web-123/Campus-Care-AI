import express from 'express';
import { body } from 'express-validator';
import { classifyMessage, clearHistory, engineStatus, getHistory } from '../controllers/aiController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.get('/status', engineStatus);
router.get('/history', requireAuth, getHistory);
router.delete('/history', requireAuth, clearHistory);

router.post(
  '/classify',
  requireAuth,
  [
    body('message').trim().notEmpty().withMessage('Please enter a message to analyze.'),
    handleValidationErrors
  ],
  classifyMessage
);

export default router;
