import express from 'express';
import {
  getMyTrips,
  getTripById,
  createTrip,
  updateTrip,
  deleteTrip,
  addItineraryItem,
  updateItineraryItem,
  reorderItineraryItems,
  deleteItineraryItem,
} from '../controllers/tripController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getMyTrips);
router.post('/', createTrip);
router.get('/:id', getTripById);
router.put('/:id', updateTrip);
router.delete('/:id', deleteTrip);
router.post('/:id/items', addItineraryItem);
router.patch('/:id/items/reorder', reorderItineraryItems);
router.put('/:id/items/:itemId', updateItineraryItem);
router.delete('/:id/items/:itemId', deleteItineraryItem);

export default router;
