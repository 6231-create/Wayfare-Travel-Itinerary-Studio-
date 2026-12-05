import express from 'express';
import {
  getAdminOverview,
  getAllUsers,
  toggleUserStatus,
  getAllBookingsAdmin,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/overview', getAdminOverview);
router.get('/users', getAllUsers);
router.patch('/users/:id/status', toggleUserStatus);
router.get('/bookings', getAllBookingsAdmin);

export default router;
