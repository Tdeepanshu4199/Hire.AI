import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const jobIdParamSchema = {
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid job ID format'),
  }),
};

export const createJobSchema = {
  body: z.object({
    title: z.string().trim().min(2).max(120),
    company: z.string().trim().min(2).max(120).optional(),
    location: z.string().trim().max(120).optional().default('Remote'),
    employmentType: z
      .enum(['full-time', 'part-time', 'contract', 'internship'])
      .optional()
      .default('full-time'),
    experienceLevel: z
      .enum(['entry', 'mid', 'senior', 'lead'])
      .optional()
      .default('mid'),
    description: z.string().trim().min(20).max(8000),
    requiredSkills: z
      .array(
        z.object({
          name: z.string().trim().min(1).max(60),
          weight: z.coerce.number().int().min(1).max(5).optional().default(3),
          isMandatory: z.boolean().optional().default(true),
        })
      )
      .min(1, 'Specify at least one required skill')
      .max(30),
    preferredSkills: z.array(z.string().trim().min(1).max(60)).max(20).optional().default([]),
    interviewConfig: z
      .object({
        modes: z.array(z.enum(['technical', 'hr'])).min(1).optional().default(['technical', 'hr']),
        includeCodingAssessment: z.boolean().optional().default(true),
        assessmentLanguage: z.enum(['javascript']).optional().default('javascript'),
        difficulty: z.enum(['easy', 'medium', 'hard']).optional().default('medium'),
        questionCount: z.coerce.number().int().min(3).max(10).optional().default(5),
      })
      .optional(),
    status: z.enum(['draft', 'open', 'closed']).optional().default('open'),
  }),
};

export const updateJobSchema = {
  params: jobIdParamSchema.params,
  body: createJobSchema.body.partial(),
};

export const matchPreviewSchema = {
  body: z.object({
    jobId: z.string().regex(objectIdRegex, 'Invalid job ID format'),
    resumeId: z.string().regex(objectIdRegex, 'Invalid resume ID format'),
  }),
};

export const applyJobSchema = {
  body: z.object({
    jobId: z.string().regex(objectIdRegex, 'Invalid job ID format'),
    resumeId: z.string().regex(objectIdRegex, 'Invalid resume ID format'),
  }),
};

export const applicationIdParamSchema = {
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid application ID format'),
  }),
};

export const recruiterDecisionSchema = {
  params: applicationIdParamSchema.params,
  body: z.object({
    status: z.enum(['shortlisted', 'rejected', 'hired', 'under_review']),
    recruiterNotes: z.string().trim().max(3000).optional(),
    rationale: z.string().trim().min(5, 'Please provide human review rationale').max(2000),
  }),
};
