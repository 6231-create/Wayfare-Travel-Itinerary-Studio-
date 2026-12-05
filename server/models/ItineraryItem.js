import mongoose from 'mongoose';

const itineraryItemSchema = new mongoose.Schema(
  {
    tripId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: true,
      index: true,
    },
    dayNumber: { type: Number, required: true, min: 1, default: 1 },
    order: { type: Number, default: 0 },
    title: { type: String, required: true, trim: true },
    location: { type: String, default: '', trim: true },
    notes: { type: String, default: '', trim: true },
    time: { type: String, default: '09:30 AM', trim: true },
  },
  { timestamps: true }
);

const ItineraryItem = mongoose.model('ItineraryItem', itineraryItemSchema);
export default ItineraryItem;
