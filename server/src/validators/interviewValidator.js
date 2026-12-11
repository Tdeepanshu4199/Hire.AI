import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const interviewIdParamSchema = {
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid interview ID format'),
  }),
};

export const startInterviewSchema = {
  body: z.object({
    targetRole: z.string().trim().min(2).max(120),
    mode: z.enum(['technical', 'hr', 'mixed']),
    difficulty: z.enum(['entry', 'mid', 'senior']).optional().default('mid'),
    maxQuestions: z.coerce.number().int().min(3).max(10).optional().default(5),
    jobId: z.string().regex(objectIdRegex).optional().nullable(),
    applicationId: z.string().regex(objectIdRegex).optional().nullable(),
  }),
};

export const respondInterviewSchema = {
  params: interviewIdParamSchema.params,
  body: z.object({
    answerText: z
      .string()
      .trim()
      .min(5, 'Please provide a more complete answer (at least 5 characters).')
      .max(6000),
    answerInputMode: z.enum(['text', 'voice']).optional().default('text'),
    durationSeconds: z.coerce.number().int().min(0).max(3600).optional().default(0),
  }),
};
