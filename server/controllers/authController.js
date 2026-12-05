import crypto from 'crypto';
import { validationResult } from 'express-validator';
import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  agencyName: user.agencyName || '',
  agencyBio: user.agencyBio || '',
  phone: user.phone || '',
  homeCity: user.homeCity || '',
  travelStyle: user.travelStyle || 'Balanced',
  savedTravellers: user.savedTravellers || [],
  savedDestinations: (user.savedDestinations || []).map((id) => String(id)),
  savedPackages: (user.savedPackages || []).map((id) => String(id)),
  createdAt: user.createdAt,
});

export const register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { name, email, password, role = 'traveller', agencyName } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    if (!['traveller', 'provider'].includes(role)) {
      return res.status(400).json({ message: 'Please choose Traveller or Travel Partner role.' });
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await User.hashPassword(password);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role,
      agencyName: role === 'provider' ? (agencyName?.trim() || `${name.trim()} Travels`) : '',
    });

    const token = generateToken(user);
    res.status(201).json({ token, user: formatUser(user) });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: 'This account has been deactivated by an admin.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken(user);
    res.json({ token, user: formatUser(user) });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('savedDestinations')
      .populate({
        path: 'savedPackages',
        populate: { path: 'destinationId', select: 'name country' },
      });

    res.json({
      user: formatUser(user),
      savedDestinationsList: user.savedDestinations || [],
      savedPackagesList: user.savedPackages || [],
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, homeCity, travelStyle, agencyName, agencyBio, savedTravellers } = req.body;
    const updates = {};

    if (name !== undefined) {
      if (String(name).trim().length < 2) {
        return res.status(400).json({ message: 'Name must be at least 2 characters.' });
      }
      updates.name = String(name).trim();
    }
    if (phone !== undefined) updates.phone = String(phone).trim();
    if (homeCity !== undefined) updates.homeCity = String(homeCity).trim();
    if (travelStyle !== undefined) updates.travelStyle = travelStyle;
    if (agencyName !== undefined) updates.agencyName = String(agencyName).trim();
    if (agencyBio !== undefined) updates.agencyBio = String(agencyBio).trim();
    if (Array.isArray(savedTravellers)) {
      updates.savedTravellers = savedTravellers
        .filter((t) => t?.name && String(t.name).trim())
        .map((t) => ({
          name: String(t.name).trim(),
          ageGroup: ['Adult', 'Child', 'Senior'].includes(t.ageGroup) ? t.ageGroup : 'Adult',
          relation: String(t.relation || 'Companion').trim(),
        }));
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.json({ message: 'Profile updated successfully.', user: formatUser(user) });
  } catch (error) {
    next(error);
  }
};

export const toggleSavedDestination = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const destId = req.params.id;
    const exists = user.savedDestinations.some((id) => String(id) === String(destId));

    if (exists) {
      user.savedDestinations = user.savedDestinations.filter((id) => String(id) !== String(destId));
    } else {
      user.savedDestinations.push(destId);
    }
    await user.save();

    res.json({
      saved: !exists,
      savedDestinations: user.savedDestinations.map((id) => String(id)),
      message: !exists ? 'Destination saved to wishlist!' : 'Removed from saved destinations.',
    });
  } catch (error) {
    next(error);
  }
};

export const toggleSavedPackage = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const pkgId = req.params.id;
    const exists = user.savedPackages.some((id) => String(id) === String(pkgId));

    if (exists) {
      user.savedPackages = user.savedPackages.filter((id) => String(id) !== String(pkgId));
    } else {
      user.savedPackages.push(pkgId);
    }
    await user.save();

    res.json({
      saved: !exists,
      savedPackages: user.savedPackages.map((id) => String(id)),
      message: !exists ? 'Package saved to wishlist!' : 'Removed from saved packages.',
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters.' });
    }

    const user = await User.findById(req.user._id).select('+passwordHash');
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    user.passwordHash = await User.hashPassword(newPassword);
    await user.save();
    res.json({ message: 'Password updated successfully.' });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: String(email || '').toLowerCase().trim() });
    if (!user) {
      return res.status(404).json({ message: 'No account found with that email address.' });
    }

    const resetToken = crypto.randomBytes(3).toString('hex').toUpperCase();
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    res.json({
      message: 'A 6-character reset code has been generated (valid for 15 minutes).',
      demoResetCode: resetToken,
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { email, resetCode, newPassword } = req.body;
    if (!email || !resetCode || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'Provide valid email, code, and 6+ char password.' });
    }

    const hashedToken = crypto
      .createHash('sha256')
      .update(String(resetCode).trim().toUpperCase())
      .digest('hex');

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    }).select('+passwordHash +resetPasswordToken +resetPasswordExpires');

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset code.' });
    }

    user.passwordHash = await User.hashPassword(newPassword);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: 'Password reset successfully. You can now sign in.' });
  } catch (error) {
    next(error);
  }
};
