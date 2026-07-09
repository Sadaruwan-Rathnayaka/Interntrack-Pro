import express from 'express';
import { 
  getDailyLogs, 
  createDailyLog, 
  updateDailyLog, 
  deleteDailyLog,
  reviewDailyLog,
  addLogComment
} from '../controllers/logController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getDailyLogs)
  .post(protect, createDailyLog);

router.route('/:id')
  .put(protect, updateDailyLog)
  .delete(protect, deleteDailyLog);

// Supervisor review and general comments routes
router.route('/:id/review')
  .post(protect, reviewDailyLog);

router.route('/:id/comment')
  .post(protect, addLogComment);

export default router;
