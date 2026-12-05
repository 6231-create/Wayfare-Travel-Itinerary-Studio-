import mongoose from 'mongoose';

const destinationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
    region: { type: String, default: '', trim: true },
    description: { type: String, required: true, trim: true },
    images: { type: [String], default: [] },
    category: {
      type: String,
      enum: ['Coastal', 'Mountains', 'Heritage', 'Adventure', 'Wellness'],
      default: 'Coastal',
    },
    bestSeason: { type: String, required: true, trim: true },
    highlights: { type: [String], default: [] },
    averageBudgetLabel: { type: String, default: '₹35,000 - ₹75,000' },
    featured: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

const Destination = mongoose.model('Destination', destinationSchema);
export default Destination;
