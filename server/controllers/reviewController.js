import Review from '../models/Review.js';
import Booking from '../models/Booking.js';
import Package from '../models/Package.js';

export const createReview = async (req, res, next) => {
  try {
    const { packageId, rating, comment } = req.body;
    if (!packageId || !rating || !comment || String(comment).trim().length < 5) {
      return res.status(400).json({ message: 'Rating (1-5) and a 5+ character review are required.' });
    }

    const eligibleBooking = await Booking.findOne({
      userId: req.user._id,
      packageId,
      status: { $in: ['confirmed', 'completed'] },
    });

    if (!eligibleBooking) {
      return res.status(403).json({
        message: 'You can review packages once you have a confirmed or completed booking.',
      });
    }

    const existing = await Review.findOne({ userId: req.user._id, packageId });
    if (existing) {
      return res.status(409).json({ message: 'You have already reviewed this package.' });
    }

    const review = await Review.create({
      userId: req.user._id,
      packageId,
      bookingId: eligibleBooking._id,
      rating: Math.min(5, Math.max(1, Number(rating))),
      comment: String(comment).trim(),
    });

    const stats = await Review.aggregate([
      { $match: { packageId: review.packageId } },
      { $group: { _id: '$packageId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);

    if (stats[0]) {
      await Package.findByIdAndUpdate(packageId, {
        ratingAverage: Math.round(stats[0].avg * 10) / 10,
        reviewsCount: stats[0].count,
      });
    }

    const populated = await review.populate('userId', 'name homeCity');
    res.status(201).json({ message: 'Thank you for sharing your review!', review: populated });
  } catch (error) {
    next(error);
  }
};

export const getPackageReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ packageId: req.params.packageId })
      .populate('userId', 'name homeCity')
      .sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (error) {
    next(error);
  }
};
