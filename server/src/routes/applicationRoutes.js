import { Router } from 'express';
import { z } from 'zod';
import {
  apply,
  getApplication,
  jobApplicants,
  matchPreview,
  myApplications,
  updateDecision,
} from '../controllers/applicationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { requireDb } from '../middleware/dbReadyMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  applicationIdParamSchema,
  applyJobSchema,
  matchPreviewSchema,
  recruiterDecisionSchema,
} from '../validators/jobValidator.js';

const jobIdParam = {
  params: z.object({
    jobId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid job ID format'),
  }),
};

const router = Router();

router.use(requireDb, protect);

router.post('/match-preview', authorize('candidate'), validate(matchPreviewSchema), matchPreview);
router.post('/', authorize('candidate'), validate(applyJobSchema), apply);
router.get('/my', authorize('candidate'), myApplications);
router.get('/job/:jobId', authorize('recruiter'), validate(jobIdParam), jobApplicants);
router.get('/:id', validate(applicationIdParamSchema), getApplication);
router.patch(
  '/:id/decision',
  authorize('recruiter'),
  validate(recruiterDecisionSchema),
  updateDecision
);

export default router;
