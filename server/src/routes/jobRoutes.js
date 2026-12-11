import { Router } from 'express';
import {
  createJob,
  deleteJob,
  getJob,
  getJobs,
  updateJob,
} from '../controllers/jobController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { requireDb } from '../middleware/dbReadyMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  createJobSchema,
  jobIdParamSchema,
  updateJobSchema,
} from '../validators/jobValidator.js';

const router = Router();

router.use(requireDb, protect);

router.get('/', getJobs);
router.get('/:id', validate(jobIdParamSchema), getJob);
router.post('/', authorize('recruiter'), validate(createJobSchema), createJob);
router.patch('/:id', authorize('recruiter'), validate(updateJobSchema), updateJob);
router.delete('/:id', authorize('recruiter'), validate(jobIdParamSchema), deleteJob);

export default router;
