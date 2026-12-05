import express from 'express';
import {
  getPackages,
  getProviderPackages,
  getPackageById,
  createPackage,
  updatePackage,
  deletePackage,
} from '../controllers/packageController.js';
import { protect, optionalAuth, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getPackages);
router.get('/provider/my', protect, authorize('provider', 'admin'), getProviderPackages);
router.get('/:id', optionalAuth, getPackageById);
router.post('/', protect, authorize('provider', 'admin'), createPackage);
router.put('/:id', protect, authorize('provider', 'admin'), updatePackage);
router.delete('/:id', protect, authorize('provider', 'admin'), deletePackage);

export default router;
