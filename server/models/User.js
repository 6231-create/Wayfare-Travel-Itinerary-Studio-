import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const savedTravellerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    ageGroup: { type: String, enum: ['Adult', 'Child', 'Senior'], default: 'Adult' },
    relation: { type: String, default: 'Companion', trim: true },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['traveller', 'provider', 'admin'],
      default: 'traveller',
    },
    isActive: { type: Boolean, default: true },
    agencyName: { type: String, default: '', trim: true },
    agencyBio: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    homeCity: { type: String, default: '', trim: true },
    travelStyle: {
      type: String,
      enum: ['Balanced', 'Luxury Boutique', 'Adventure', 'Cultural', 'Slow Coastal'],
      default: 'Balanced',
    },
    savedTravellers: { type: [savedTravellerSchema], default: [] },
    savedDestinations: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Destination' }],
    savedPackages: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Package' }],
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

userSchema.statics.hashPassword = async function (plain) {
  return bcrypt.hash(plain, 10);
};

userSchema.methods.comparePassword = async function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

const User = mongoose.model('User', userSchema);
export default User;
