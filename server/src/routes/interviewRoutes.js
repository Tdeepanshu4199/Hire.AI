import { Router } from 'express';
import {
  completeInterview,
  getInterview,
  getInterviews,
  respondToInterview,
  startInterview,
} from '../controllers/interviewController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { requireDb } from '../middleware/dbReadyMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  interviewIdParamSchema,
  respondInterviewSchema,
  startInterviewSchema,
} from '../validators/interviewValidator.js';

const router = Router();

router.use(requireDb, protect);

router.post('/start', authorize('candidate'), validate(startInterviewSchema), startInterview);
router.get('/', authorize('candidate'), getInterviews);
router.get('/:id', validate(interviewIdParamSchema), getInterview);
router.post(
  '/:id/respond',
  authorize('candidate'),
  validate(respondInterviewSchema),
  respondToInterview
);
router.post(
  '/:id/complete',
  authorize('candidate'),
  validate(interviewIdParamSchema),
  completeInterview
);

export default router;
