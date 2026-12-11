import { Router } from 'express';
import { z } from 'zod';
import {
  uploadResume,
  getResumes,
  getResume,
  setActiveResume,
  analyzeResume,
  removeResume,
} from '../controllers/resumeController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { requireDb } from '../middleware/dbReadyMiddleware.js';
import { uploadResumePdf } from '../middleware/uploadMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';

const idParamSchema = {
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid resume ID format'),
  }),
};

const router = Router();

router.use(requireDb, protect, authorize('candidate'));

router.post('/upload', uploadResumePdf, uploadResume);
router.get('/', getResumes);
router.get('/:id', validate(idParamSchema), getResume);
router.patch('/:id/activate', validate(idParamSchema), setActiveResume);
router.post('/:id/analyze', validate(idParamSchema), analyzeResume);
router.delete('/:id', validate(idParamSchema), removeResume);

export default router;
