import { Router } from 'express';
import {
  compareCandidates,
  getMyReports,
  getReport,
  reviewReport,
  synthesizeReport,
} from '../controllers/reportController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { requireDb } from '../middleware/dbReadyMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  compareCandidatesSchema,
  humanReviewSchema,
  reportIdParamSchema,
  synthesizeReportSchema,
} from '../validators/reportValidator.js';

const router = Router();

router.use(requireDb, protect);

router.post(
  '/synthesize',
  authorize('candidate'),
  validate(synthesizeReportSchema),
  synthesizeReport
);
router.get('/my', authorize('candidate'), getMyReports);
router.post(
  '/compare',
  authorize('recruiter'),
  validate(compareCandidatesSchema),
  compareCandidates
);
router.get('/:id', validate(reportIdParamSchema), getReport);
router.patch(
  '/:id/review',
  authorize('recruiter'),
  validate(humanReviewSchema),
  reviewReport
);

export default router;
