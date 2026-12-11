import { Router } from 'express';
import { env } from '../config/env.js';
import { getDbStatus } from '../config/db.js';
import authRoutes from './authRoutes.js';
import candidateRoutes from './candidateRoutes.js';
import resumeRoutes from './resumeRoutes.js';
import jobRoutes from './jobRoutes.js';
import applicationRoutes from './applicationRoutes.js';
import interviewRoutes from './interviewRoutes.js';
import assessmentRoutes from './assessmentRoutes.js';
import reportRoutes from './reportRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  const database = getDbStatus();

  res.status(200).json({
    success: true,
    data: {
      status: 'ok',
      service: 'HIRE.AI 2.0 API',
      version: '1.0.0',
      phase: 8,
      environment: env.NODE_ENV,
      database,
      ai: {
        configured: Boolean(env.GEMINI_API_KEY && env.GEMINI_API_KEY !== 'your_gemini_api_key_here'),
        status: Boolean(env.GEMINI_API_KEY && env.GEMINI_API_KEY !== 'your_gemini_api_key_here')
          ? 'ready'
          : 'awaiting_api_key',
      },
      timestamp: new Date().toISOString(),
    },
  });
});

router.use('/auth', authRoutes);
router.use('/candidate', candidateRoutes);
router.use('/resumes', resumeRoutes);
router.use('/jobs', jobRoutes);
router.use('/applications', applicationRoutes);
router.use('/interviews', interviewRoutes);
router.use('/assessments', assessmentRoutes);
router.use('/reports', reportRoutes);

export default router;
