import { GoogleGenAI, Schema } from '@google/genai';

const MODEL_CANDIDATES = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-2.5-flash-lite',
];

export function formatGeminiError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  try {
    const jsonStart = raw.indexOf('{');
    if (jsonStart !== -1) {
      const parsed = JSON.parse(raw.slice(jsonStart)) as {
        error?: { message?: string; status?: string; code?: number };
      };
      if (parsed.error?.message) {
        return parsed.error.message;
      }
    }
  } catch {
    // Fall back to truncated raw message
  }
  return raw.length > 160 ? `${raw.slice(0, 157)}...` : raw;
}

export async function generateStructuredJson<T>(params: {
  apiKey: string;
  prompt: string;
  schema: Schema;
  temperature?: number;
}): Promise<{ data: T; modelUsed: string }> {
  const ai = new GoogleGenAI({ apiKey: params.apiKey });
  const preferred = process.env.GEMINI_MODEL?.trim();
  const candidates = preferred
    ? [preferred, ...MODEL_CANDIDATES.filter((m) => m !== preferred)]
    : MODEL_CANDIDATES;

  let lastError: unknown = null;

  for (const model of candidates) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: params.prompt,
        config: {
          temperature: params.temperature ?? 0.7,
          responseMimeType: 'application/json',
          responseSchema: params.schema,
        },
      });

      const parsed = JSON.parse(response.text || '{}') as T;
      return { data: parsed, modelUsed: model };
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isModelNotFound =
        msg.includes('NOT_FOUND') ||
        msg.includes('404') ||
        msg.includes('no longer available');
      if (!isModelNotFound) {
        throw err;
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('No supported Gemini model succeeded.');
}
