import express from 'express';
import {
  createReport,
  getPublicReports,
  getReportById,
  getNearbyReports,
  getMyReports,
  getReportStatistics,
  getComments,
  addComment,
  deleteComment,
  toggleUpvote,
  editCitizenReport,
  cancelCitizenReport,
  submitFeedback,
  reopenReport
} from '../controllers/reportController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

// Public routes
router.get('/', getPublicReports);
router.get('/statistics', getReportStatistics);
router.get('/nearby', getNearbyReports);
router.get('/:id', getReportById);
router.get('/:id/comments', getComments);

// Protected Citizen routes
router.post('/', protect, upload.single('image'), createReport);
router.get('/user/my', protect, getMyReports);
router.patch('/:id', protect, editCitizenReport);
router.delete('/:id', protect, cancelCitizenReport);
router.post('/:id/upvote', protect, toggleUpvote);
router.post('/:id/comments', protect, addComment);
router.delete('/:id/comments/:commentId', protect, deleteComment);
router.post('/:id/feedback', protect, submitFeedback);
router.post('/:id/reopen', protect, reopenReport);

export default router;
