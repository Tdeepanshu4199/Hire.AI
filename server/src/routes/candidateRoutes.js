import { Router } from 'express';
import { getProfile, updateProfile, getDashboard } from '../controllers/candidateController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { requireDb } from '../middleware/dbReadyMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { updateProfileSchema } from '../validators/profileValidator.js';

const router = Router();

router.use(requireDb, protect, authorize('candidate'));

router.get('/profile', getProfile);
router.put('/profile', validate(updateProfileSchema), updateProfile);
router.get('/dashboard', getDashboard);

export default router;
