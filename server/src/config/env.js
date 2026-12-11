import crypto from 'node:crypto';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const runtimeFallbackSecret = crypto.randomBytes(32).toString('hex');

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),
  MONGO_URI: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || val.startsWith('mongodb://') || val.startsWith('mongodb+srv://'),
      { message: 'MONGO_URI must start with mongodb:// or mongodb+srv://' }
    ),
  JWT_SECRET: z.string().trim().optional(),
  JWT_EXPIRES_IN: z.string().default('7d'),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default('gemini-2.5-flash'),
});

export function loadEnv(rawEnv = process.env) {
  const parsed = envSchema.safeParse(rawEnv);

  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${formatted}`);
  }

  const config = parsed.data;

  if (config.NODE_ENV === 'production' && !config.MONGO_URI) {
    throw new Error('MONGO_URI is required when NODE_ENV=production.');
  }

  const isPlaceholderSecret =
    !config.JWT_SECRET ||
    config.JWT_SECRET === 'replace_with_a_long_random_secret_at_least_32_chars';

  if (config.NODE_ENV === 'production' && (isPlaceholderSecret || config.JWT_SECRET.length < 32)) {
    throw new Error('JWT_SECRET (at least 32 characters) is required when NODE_ENV=production.');
  }

  if (isPlaceholderSecret) {
    config.JWT_SECRET = runtimeFallbackSecret;
    config.jwtSecretConfigured = false;
  } else {
    config.jwtSecretConfigured = true;
  }

  return config;
}

export const env = loadEnv();

