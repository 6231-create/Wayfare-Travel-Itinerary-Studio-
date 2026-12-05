import express from 'express';
import {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  getProviderBookings,
  updateBookingStatus,
} from '../controllers/bookingController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('traveller', 'admin'), createBooking);
router.get('/my', getMyBookings);
router.get('/provider', authorize('provider', 'admin'), getProviderBookings);
router.get('/:id', getBookingById);
router.patch('/:id/cancel', cancelBooking);
router.patch('/:id/status', authorize('provider', 'admin'), updateBookingStatus);

export default router;
