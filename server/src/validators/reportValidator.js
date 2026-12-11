import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const reportIdParamSchema = {
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid report ID format'),
  }),
};

export const synthesizeReportSchema = {
  body: z
    .object({
      interviewId: z.string().regex(objectIdRegex).optional().nullable(),
      assessmentId: z.string().regex(objectIdRegex).optional().nullable(),
      applicationId: z.string().regex(objectIdRegex).optional().nullable(),
      jobId: z.string().regex(objectIdRegex).optional().nullable(),
    })
    .refine((data) => Boolean(data.interviewId || data.assessmentId), {
      message: 'Provide at least an interviewId or assessmentId to synthesize a report.',
    }),
};

export const humanReviewSchema = {
  params: reportIdParamSchema.params,
  body: z.object({
    status: z.enum(['reviewed', 'overridden']),
    recruiterComments: z.string().trim().min(5).max(3000),
    adjustedRecommendation: z.string().trim().max(500).optional().default(''),
  }),
};

export const compareCandidatesSchema = {
  body: z.object({
    jobId: z.string().regex(objectIdRegex, 'Invalid job ID format'),
    applicationIds: z
      .array(z.string().regex(objectIdRegex))
      .min(2, 'Select at least 2 applicants to compare')
      .max(4, 'Compare up to 4 applicants at once'),
  }),
};
