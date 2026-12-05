import Trip from '../models/Trip.js';
import ItineraryItem from '../models/ItineraryItem.js';
import Destination from '../models/Destination.js';

export const getMyTrips = async (req, res, next) => {
  try {
    const trips = await Trip.find({ userId: req.user._id })
      .populate('destinationId', 'name country images bestSeason category')
      .sort({ startDate: 1, createdAt: -1 });

    const tripIds = trips.map((t) => t._id);
    const counts = await ItineraryItem.aggregate([
      { $match: { tripId: { $in: tripIds } } },
      { $group: { _id: '$tripId', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    const enriched = trips.map((t) => ({
      ...t.toObject(),
      itemsCount: countMap.get(String(t._id)) || 0,
    }));

    res.json({ trips: enriched });
  } catch (error) {
    next(error);
  }
};

export const getTripById = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id).populate(
      'destinationId',
      'name country region images bestSeason highlights'
    );
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found.' });
    }

    if (String(trip.userId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You are not authorized to view this trip.' });
    }

    const items = await ItineraryItem.find({ tripId: trip._id }).sort({
      dayNumber: 1,
      order: 1,
      createdAt: 1,
    });

    res.json({ trip, items });
  } catch (error) {
    next(error);
  }
};

export const createTrip = async (req, res, next) => {
  try {
    const { destinationId, title, startDate, endDate, travellers, notes } = req.body;
    if (!destinationId || !title || !startDate || !endDate) {
      return res.status(400).json({ message: 'Destination, title, start date, and end date are required.' });
    }

    if (new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({ message: 'End date cannot be earlier than start date.' });
    }

    const dest = await Destination.findById(destinationId);
    if (!dest) {
      return res.status(404).json({ message: 'Selected destination not found.' });
    }

    const trip = await Trip.create({
      userId: req.user._id,
      destinationId,
      title: title.trim(),
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      travellers: Math.max(1, Number(travellers) || 1),
      notes: notes?.trim() || '',
    });

    const populated = await trip.populate('destinationId', 'name country images bestSeason category');
    res.status(201).json({ message: 'Trip created! Start adding day-wise activities.', trip: populated });
  } catch (error) {
    next(error);
  }
};

export const updateTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found.' });
    }
    if (String(trip.userId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to modify this trip.' });
    }

    const { title, startDate, endDate, travellers, notes, status } = req.body;
    if (title !== undefined) trip.title = title.trim();
    if (startDate !== undefined) trip.startDate = new Date(startDate);
    if (endDate !== undefined) trip.endDate = new Date(endDate);
    if (travellers !== undefined) trip.travellers = Math.max(1, Number(travellers) || 1);
    if (notes !== undefined) trip.notes = notes.trim();
    if (status !== undefined) trip.status = status;

    await trip.save();
    res.json({ message: 'Trip updated.', trip });
  } catch (error) {
    next(error);
  }
};

export const deleteTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found.' });
    }
    if (String(trip.userId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this trip.' });
    }

    await Promise.all([ItineraryItem.deleteMany({ tripId: trip._id }), trip.deleteOne()]);
    res.json({ message: 'Trip and itinerary deleted.' });
  } catch (error) {
    next(error);
  }
};

export const addItineraryItem = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ message: 'Trip not found.' });
    if (String(trip.userId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to edit this itinerary.' });
    }

    const { dayNumber = 1, title, location = '', notes = '', time = '09:30 AM' } = req.body;
    if (!title || !String(title).trim()) {
      return res.status(400).json({ message: 'Activity title is required.' });
    }

    const dayNum = Math.max(1, Number(dayNumber) || 1);
    const existingCount = await ItineraryItem.countDocuments({ tripId: trip._id, dayNumber: dayNum });

    const item = await ItineraryItem.create({
      tripId: trip._id,
      dayNumber: dayNum,
      order: existingCount,
      title: title.trim(),
      location: location.trim(),
      notes: notes.trim(),
      time: time.trim() || '09:30 AM',
    });

    res.status(201).json({ message: 'Activity added to Day ' + dayNum, item });
  } catch (error) {
    next(error);
  }
};

export const updateItineraryItem = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ message: 'Trip not found.' });
    if (String(trip.userId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to edit this itinerary.' });
    }

    const item = await ItineraryItem.findOne({ _id: req.params.itemId, tripId: trip._id });
    if (!item) return res.status(404).json({ message: 'Itinerary item not found.' });

    const { dayNumber, title, location, notes, time, order } = req.body;
    if (dayNumber !== undefined) item.dayNumber = Math.max(1, Number(dayNumber) || 1);
    if (title !== undefined) item.title = title.trim();
    if (location !== undefined) item.location = location.trim();
    if (notes !== undefined) item.notes = notes.trim();
    if (time !== undefined) item.time = time.trim();
    if (order !== undefined) item.order = Number(order);

    await item.save();
    res.json({ message: 'Itinerary activity updated.', item });
  } catch (error) {
    next(error);
  }
};

export const reorderItineraryItems = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ message: 'Trip not found.' });
    if (String(trip.userId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to reorder this itinerary.' });
    }

    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ message: 'orderedIds array is required.' });
    }

    await Promise.all(
      orderedIds.map((itemId, idx) =>
        ItineraryItem.findOneAndUpdate(
          { _id: itemId, tripId: trip._id },
          { order: idx }
        )
      )
    );

    const items = await ItineraryItem.find({ tripId: trip._id }).sort({ dayNumber: 1, order: 1 });
    res.json({ message: 'Itinerary order saved.', items });
  } catch (error) {
    next(error);
  }
};

export const deleteItineraryItem = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ message: 'Trip not found.' });
    if (String(trip.userId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to delete this activity.' });
    }

    await ItineraryItem.findOneAndDelete({ _id: req.params.itemId, tripId: trip._id });
    res.json({ message: 'Activity removed from itinerary.' });
  } catch (error) {
    next(error);
  }
};
