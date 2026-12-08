import { GoogleGenAI } from "@google/genai";

const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const DEFAULT_TIMEOUT_MS = 25000;

export function getGeminiConfig() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  return { apiKey, model };
}

export function createGeminiClient() {
  const { apiKey, model } = getGeminiConfig();
  if (!apiKey) {
    return { ok: false, error: "MISSING_KEY", model };
  }
  const ai = new GoogleGenAI({ apiKey });
  return { ok: true, ai, model };
}

export async function withTimeout(promise, timeoutMs = DEFAULT_TIMEOUT_MS) {
  let timerId;
  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => {
      const err = new Error("Request to Gemini timed out.");
      err.code = "GEMINI_TIMEOUT";
      reject(err);
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    clearTimeout(timerId);
  }
}

export function mapGeminiError(error) {
  const message = typeof error?.message === "string" ? error.message : "";
  const status = error?.status ?? error?.statusCode;

  if (error?.code === "GEMINI_TIMEOUT" || /timeout/i.test(message)) {
    return {
      status: 504,
      error: "The AI service took too long to respond. Please try again.",
    };
  }

  if (status === 429 || /rate limit|quota|429|RESOURCE_EXHAUSTED/i.test(message)) {
    return {
      status: 429,
      error: "AI rate limit reached. Please wait a moment and try again.",
    };
  }

  if (status === 401 || status === 403 || /API key|permission|unauthenticated/i.test(message)) {
    return {
      status: 502,
      error: "AI authentication failed. Check your GEMINI_API_KEY configuration.",
    };
  }

  return {
    status: 502,
    error: "Unable to complete AI analysis right now. Please try again.",
  };
}
