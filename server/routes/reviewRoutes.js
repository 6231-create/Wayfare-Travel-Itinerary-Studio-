import express from 'express';
import { createReview, getPackageReviews } from '../controllers/reviewController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/package/:packageId', getPackageReviews);
router.post('/', protect, authorize('traveller', 'admin'), createReview);

export default router;
