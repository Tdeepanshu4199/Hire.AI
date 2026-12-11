import { GoogleGenAI } from '@google/genai';
import { env } from './env.js';

let cachedClient = null;

export function isGeminiConfigured() {
  const key = env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'your_gemini_api_key_here');
}

export function getGeminiClient() {
  if (!isGeminiConfigured()) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY.trim() });
  }
  return cachedClient;
}
