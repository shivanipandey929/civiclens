import express from 'express';
import {
  getAdminReports,
  updateReport,
  getAdminAnalytics,
  getUsers,
  updateUserRole,
  getFieldOfficers,
  bulkUpdateReports,
  getSystemActivity,
  exportReportsCSV
} from '../controllers/adminController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

// Protect all admin routes with authentication & role-based authorization
router.use(protect);
router.use(authorize('admin', 'field'));

router.get('/reports', getAdminReports);
router.get('/reports/export', authorize('admin'), exportReportsCSV);
router.patch('/reports/bulk', authorize('admin'), bulkUpdateReports);
router.patch('/reports/:id', upload.single('resolutionImage'), updateReport);
router.get('/analytics', getAdminAnalytics);
router.get('/activity', getSystemActivity);
router.get('/field-officers', getFieldOfficers);

// Admin-only management endpoints
router.get('/users', authorize('admin'), getUsers);
router.patch('/users/:id/role', authorize('admin'), updateUserRole);

export default router;
