import express from 'express';
import {
  createReport,
  getPublicReports,
  getReportById,
  getNearbyReports,
  getMyReports,
  getReportStatistics
} from '../controllers/reportController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

// Public routes
router.get('/', getPublicReports);
router.get('/statistics', getReportStatistics);
router.get('/nearby', getNearbyReports);
router.get('/:id', getReportById);

// Protected Citizen routes
router.post('/', protect, upload.single('image'), createReport);
router.get('/user/my', protect, getMyReports);

export default router;
