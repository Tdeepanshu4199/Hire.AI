import { Router } from 'express';
import {
  generateAssessment,
  getAssessment,
  getAssessments,
  submitAssessment,
} from '../controllers/assessmentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { requireDb } from '../middleware/dbReadyMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  assessmentIdParamSchema,
  generateAssessmentSchema,
  submitAssessmentSchema,
} from '../validators/assessmentValidator.js';

const router = Router();

router.use(requireDb, protect);

router.post(
  '/generate',
  authorize('candidate'),
  validate(generateAssessmentSchema),
  generateAssessment
);
router.get('/', authorize('candidate'), getAssessments);
router.get('/:id', validate(assessmentIdParamSchema), getAssessment);
router.post(
  '/:id/submit',
  authorize('candidate'),
  validate(submitAssessmentSchema),
  submitAssessment
);

export default router;
