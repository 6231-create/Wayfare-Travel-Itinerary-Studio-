import mongoose from 'mongoose';

const packageSchema = new mongoose.Schema(
  {
    providerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    destinationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Tour Package', 'Boutique Stay', 'Guided Activity'],
      default: 'Tour Package',
    },
    inclusions: { type: [String], default: [] },
    durationDays: { type: Number, required: true, min: 1, default: 4 },
    price: { type: Number, required: true, min: 0 },
    capacity: { type: Number, required: true, min: 1, default: 12 },
    images: { type: [String], default: [] },
    status: {
      type: String,
      enum: ['published', 'draft'],
      default: 'published',
    },
    ratingAverage: { type: Number, default: 0 },
    reviewsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Package = mongoose.model('Package', packageSchema);
export default Package;
