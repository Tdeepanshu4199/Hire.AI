import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const assessmentIdParamSchema = {
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid assessment ID format'),
  }),
};

export const generateAssessmentSchema = {
  body: z.object({
    type: z.enum(['coding', 'debugging']),
    difficulty: z.enum(['easy', 'medium', 'hard']).optional().default('medium'),
    targetRole: z.string().trim().min(2).max(120).optional().default('Full-Stack JavaScript Engineer'),
    jobId: z.string().regex(objectIdRegex).optional().nullable(),
    applicationId: z.string().regex(objectIdRegex).optional().nullable(),
  }),
};

export const submitAssessmentSchema = {
  params: assessmentIdParamSchema.params,
  body: z.object({
    submittedCode: z
      .string()
      .trim()
      .min(10, 'Submitted code is too short.')
      .max(20000),
    explanationText: z
      .string()
      .trim()
      .min(10, 'Please explain your approach or root-cause fix (at least 10 characters).')
      .max(5000),
    clientTestSummary: z
      .object({
        passed: z.number().int().min(0),
        total: z.number().int().min(0),
        executionTimeMs: z.number().min(0).optional().default(0),
        timedOut: z.boolean().optional().default(false),
        runtimeError: z.string().max(1000).optional().default(''),
        details: z
          .array(
            z.object({
              name: z.string(),
              passed: z.boolean(),
              actual: z.any().optional(),
              expected: z.any().optional(),
              error: z.string().optional(),
            })
          )
          .optional()
          .default([]),
      })
      .optional(),
  }),
};
