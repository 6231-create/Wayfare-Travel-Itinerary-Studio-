import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    packageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Package',
      required: true,
      index: true,
    },
    providerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    dates: {
      startDate: { type: Date, required: true },
      endDate: { type: Date, required: true },
    },
    travellers: { type: Number, required: true, min: 1 },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'rejected', 'cancelled'],
      default: 'pending',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid_test', 'refunded'],
      default: 'paid_test',
    },
    paymentMethod: {
      type: String,
      enum: ['sandbox_card', 'sandbox_upi'],
      default: 'sandbox_card',
    },
    bookingRef: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    specialRequests: { type: String, default: '', trim: true },
    partnerNote: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

const Booking = mongoose.model('Booking', bookingSchema);
export default Booking;
