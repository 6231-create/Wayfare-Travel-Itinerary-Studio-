import crypto from 'crypto';
import Booking from '../models/Booking.js';
import Package from '../models/Package.js';
import Trip from '../models/Trip.js';
import { upsertNotification } from '../utils/notificationHelper.js';

export const createBooking = async (req, res, next) => {
  try {
    const {
      packageId,
      startDate,
      endDate,
      travellers = 1,
      paymentMethod = 'sandbox_card',
      specialRequests = '',
    } = req.body;

    if (!packageId || !startDate) {
      return res.status(400).json({ message: 'Package and departure date are required.' });
    }

    const pkg = await Package.findById(packageId).populate('destinationId', 'name country');
    if (!pkg || pkg.status !== 'published') {
      return res.status(404).json({ message: 'Selected travel package is not available.' });
    }

    const count = Math.max(1, Number(travellers) || 1);
    if (count > pkg.capacity) {
      return res.status(400).json({
        message: `Only ${pkg.capacity} spots are available per departure for this package.`,
      });
    }

    const parsedStart = new Date(startDate);
    if (Number.isNaN(parsedStart.getTime())) {
      return res.status(400).json({ message: 'Please provide a valid departure date.' });
    }

    const parsedEnd = endDate
      ? new Date(endDate)
      : new Date(parsedStart.getTime() + (pkg.durationDays || 4) * 86400000);

    if (parsedEnd < parsedStart) {
      return res.status(400).json({ message: 'Return date must be after departure date.' });
    }

    const bookingRef = `WF-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const total = pkg.price * count;

    const booking = await Booking.create({
      userId: req.user._id,
      packageId: pkg._id,
      providerId: pkg.providerId,
      dates: { startDate: parsedStart, endDate: parsedEnd },
      travellers: count,
      total,
      status: 'pending',
      paymentStatus: 'paid_test',
      paymentMethod: ['sandbox_card', 'sandbox_upi'].includes(paymentMethod)
        ? paymentMethod
        : 'sandbox_card',
      bookingRef,
      specialRequests: String(specialRequests).trim(),
    });

    // Automatically create a matching booked Trip entry so the traveller can plan day-wise activities right away
    await Trip.create({
      userId: req.user._id,
      destinationId: pkg.destinationId._id,
      title: `${pkg.title}`,
      startDate: parsedStart,
      endDate: parsedEnd,
      travellers: count,
      notes: `Booking Ref: ${bookingRef}`,
      status: 'booked',
    });

    await Promise.all([
      upsertNotification({
        userId: req.user._id,
        title: `Booking Request Placed (${bookingRef})`,
        message: `Your test-paid booking for "${pkg.title}" is pending partner confirmation.`,
        type: 'booking_update',
        relatedUrl: `/bookings/${booking._id}`,
      }),
      upsertNotification({
        userId: pkg.providerId,
        title: `New Booking Request (${bookingRef})`,
        message: `${req.user.name} booked "${pkg.title}" for ${count} traveller(s).`,
        type: 'new_booking',
        relatedUrl: '/provider/bookings',
      }),
    ]);

    const populated = await Booking.findById(booking._id)
      .populate({
        path: 'packageId',
        select: 'title price durationDays category images destinationId',
        populate: { path: 'destinationId', select: 'name country' },
      })
      .populate('providerId', 'name agencyName');

    res.status(201).json({
      message: `Booking ${bookingRef} confirmed with Sandbox Payment!`,
      booking: populated,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate({
        path: 'packageId',
        select: 'title price durationDays category images destinationId',
        populate: { path: 'destinationId', select: 'name country images' },
      })
      .populate('providerId', 'name agencyName')
      .sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (error) {
    next(error);
  }
};

export const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate({
        path: 'packageId',
        populate: { path: 'destinationId', select: 'name country region bestSeason images' },
      })
      .populate('userId', 'name email homeCity phone')
      .populate('providerId', 'name email agencyName');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    const isAllowed =
      req.user.role === 'admin' ||
      String(booking.userId?._id) === String(req.user._id) ||
      String(booking.providerId?._id) === String(req.user._id);

    if (!isAllowed) {
      return res.status(403).json({ message: 'You do not have access to this booking.' });
    }

    res.json({ booking });
  } catch (error) {
    next(error);
  }
};

export const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('packageId', 'title');
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });

    if (String(booking.userId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to cancel this booking.' });
    }

    if (['cancelled', 'rejected', 'completed'].includes(booking.status)) {
      return res.status(400).json({ message: `Cannot cancel a ${booking.status} booking.` });
    }

    booking.status = 'cancelled';
    if (booking.paymentStatus === 'paid_test') {
      booking.paymentStatus = 'refunded';
    }
    await booking.save();

    await upsertNotification({
      userId: booking.providerId,
      title: `Booking Cancelled (${booking.bookingRef})`,
      message: `${req.user.name} cancelled booking ${booking.bookingRef} for "${booking.packageId?.title}".`,
      type: 'booking_update',
      relatedUrl: '/provider/bookings',
    });

    res.json({ message: 'Booking cancelled and test payment refunded.', booking });
  } catch (error) {
    next(error);
  }
};

export const getProviderBookings = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { providerId: req.user._id };
    if (req.query.status) filter.status = req.query.status;

    const bookings = await Booking.find(filter)
      .populate({
        path: 'packageId',
        select: 'title price durationDays destinationId',
        populate: { path: 'destinationId', select: 'name country' },
      })
      .populate('userId', 'name email phone homeCity')
      .sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (error) {
    next(error);
  }
};

export const updateBookingStatus = async (req, res, next) => {
  try {
    const { status, partnerNote } = req.body;
    const allowed = ['confirmed', 'completed', 'rejected'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid booking status update.' });
    }

    const booking = await Booking.findById(req.params.id).populate('packageId', 'title');
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });

    if (req.user.role !== 'admin' && String(booking.providerId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to manage this booking.' });
    }

    booking.status = status;
    if (partnerNote !== undefined) booking.partnerNote = String(partnerNote).trim();
    if (status === 'rejected' && booking.paymentStatus === 'paid_test') {
      booking.paymentStatus = 'refunded';
    }
    await booking.save();

    await upsertNotification({
      userId: booking.userId,
      title: `Booking ${status.charAt(0).toUpperCase() + status.slice(1)} (${booking.bookingRef})`,
      message: `Your booking for "${booking.packageId?.title}" is now ${status}.`,
      type: 'booking_update',
      relatedUrl: `/bookings/${booking._id}`,
    });

    res.json({ message: `Booking marked as ${status}.`, booking });
  } catch (error) {
    next(error);
  }
};
