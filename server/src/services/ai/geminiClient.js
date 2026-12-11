import { env } from '../../config/env.js';
import { getGeminiClient, isGeminiConfigured } from '../../config/gemini.js';
import { AppError } from '../../utils/AppError.js';

/**
 * Strips closing XML delimiter sequences from untrusted user text
 * so prompt-injection attempts cannot break out of data tags.
 */
export function sanitizeUntrustedText(text = '', maxLength = 24000) {
  return String(text)
    .replace(/<\/?[a-zA-Z_][a-zA-Z0-9_-]*>/g, '[tag]')
    .slice(0, maxLength);
}

export function getAiAvailability() {
  const configured = isGeminiConfigured();
  return {
    configured,
    model: env.GEMINI_MODEL,
    message: configured
      ? 'Gemini AI service ready.'
      : 'Gemini API key is not configured in server/.env yet.',
  };
}

/**
 * Calls Google Gemini with structured JSON output enforcement and Zod validation.
 */
export async function generateStructuredJson({
  systemInstruction,
  prompt,
  responseSchema,
  zodSchema,
  temperature = 0.2,
  maxRetries = 1,
}) {
  const client = getGeminiClient();
  if (!client) {
    throw new AppError(
      'Gemini API key is not configured in server/.env.',
      503,
      'AI_NOT_CONFIGURED'
    );
  }

  let lastError = null;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      const response = await client.models.generateContent({
        model: env.GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          ...(responseSchema ? { responseSchema } : {}),
          temperature,
        },
      });

      const rawText = response?.text;
      if (!rawText) {
        throw new Error('Empty response received from Gemini API.');
      }

      const parsedJson = JSON.parse(rawText);
      if (zodSchema) {
        const validated = zodSchema.safeParse(parsedJson);
        if (!validated.success) {
          throw new Error(
            `AI output failed schema validation: ${validated.error.issues
              .map((i) => `${i.path.join('.')}: ${i.message}`)
              .join('; ')}`
          );
        }
        return validated.data;
      }

      return parsedJson;
    } catch (err) {
      lastError = err;
    }
  }

  throw new AppError(
    `AI service request failed: ${lastError?.message || 'Unknown error'}`,
    502,
    'AI_GENERATION_FAILED'
  );
}
