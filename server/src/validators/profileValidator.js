import { z } from 'zod';

const optionalHttpUrl = z
  .string()
  .trim()
  .optional()
  .default('')
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'URL must start with http:// or https://' }
  );

export const updateProfileSchema = {
  body: z.object({
    name: z.string().trim().min(2).max(80).optional(),
    headline: z.string().trim().max(160).optional().default(''),
    bio: z.string().trim().max(2000).optional().default(''),
    location: z.string().trim().max(120).optional().default(''),
    yearsOfExperience: z.coerce.number().min(0).max(60).optional().default(0),
    targetRole: z.string().trim().max(120).optional().default(''),
    skills: z
      .array(
        z.object({
          name: z.string().trim().min(1).max(60),
          proficiency: z.enum(['beginner', 'intermediate', 'advanced']).default('intermediate'),
          source: z.enum(['manual', 'resume']).optional().default('manual'),
        })
      )
      .max(50)
      .optional()
      .default([]),
    links: z
      .object({
        github: optionalHttpUrl,
        linkedin: optionalHttpUrl,
        portfolio: optionalHttpUrl,
      })
      .optional()
      .default({ github: '', linkedin: '', portfolio: '' }),
  }),
};
