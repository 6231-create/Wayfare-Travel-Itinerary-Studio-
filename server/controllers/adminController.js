import User from '../models/User.js';
import Destination from '../models/Destination.js';
import Package from '../models/Package.js';
import Booking from '../models/Booking.js';
import Trip from '../models/Trip.js';

export const getAdminOverview = async (req, res, next) => {
  try {
    const [totalUsers, totalDestinations, publishedPackages, totalBookings, totalTrips, revenueAgg] =
      await Promise.all([
        User.countDocuments(),
        Destination.countDocuments(),
        Package.countDocuments({ status: 'published' }),
        Booking.countDocuments(),
        Trip.countDocuments(),
        Booking.aggregate([
          { $match: { status: { $in: ['confirmed', 'completed', 'pending'] } } },
          { $group: { _id: null, totalRevenue: { $sum: '$total' } } },
        ]),
      ]);

    res.json({
      stats: {
        totalUsers,
        totalDestinations,
        publishedPackages,
        totalBookings,
        totalTrips,
        testRevenue: revenueAgg[0]?.totalRevenue || 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    next(error);
  }
};

export const toggleUserStatus = async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot deactivate your own admin account.' });
    }
    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'User not found.' });

    user.isActive = !user.isActive;
    await user.save();
    res.json({
      message: `User ${user.isActive ? 'activated' : 'deactivated'}.`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllBookingsAdmin = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate({
        path: 'packageId',
        select: 'title destinationId',
        populate: { path: 'destinationId', select: 'name country' },
      })
      .populate('userId', 'name email')
      .populate('providerId', 'name agencyName')
      .sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (error) {
    next(error);
  }
};
