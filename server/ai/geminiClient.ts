import type { Response } from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

export const MODEL_LITE = process.env.GEMINI_MODEL_LITE || 'gemini-3.5-flash-lite';
export const MODEL_FLASH = process.env.GEMINI_MODEL_FLASH || 'gemini-4-hydrogen';

export type ContextMode = 'mixed' | 'everyday' | 'tech';

let cachedAiClient: { apiKey: string; client: GoogleGenAI } | null = null;

export function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY no está configurada en el servidor.');
  }
  if (cachedAiClient && cachedAiClient.apiKey === apiKey) {
    return cachedAiClient.client;
  }
  const client = new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 45000,
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  cachedAiClient = { apiKey, client };
  return client;
}

function extractJsonText(raw: string | undefined): string {
  if (!raw) return '{}';
  let cleaned = raw.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  return cleaned;
}

function extractErrorInfo(err: unknown): { statusCode?: number; rawMessage: string } {
  const errObj = err as {
    status?: number;
    code?: number | string;
    message?: string;
    cause?: { code?: string | number; message?: string } | Error;
    error?: { code?: number; status?: string; message?: string };
  } | null;

  const baseMessage =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
        ? err
        : errObj?.message || errObj?.error?.message || String(err);

  const cause = errObj?.cause as { code?: string | number; message?: string } | undefined;
  const causeDetail = [cause?.code, cause?.message].filter(Boolean).join(' ');
  const rawMessage = causeDetail ? `${baseMessage} (${causeDetail})` : baseMessage;

  let statusCode: number | undefined;
  if (typeof errObj?.status === 'number') {
    statusCode = errObj.status;
  } else if (typeof errObj?.code === 'number') {
    statusCode = errObj.code;
  } else if (typeof errObj?.error?.code === 'number') {
    statusCode = errObj.error.code;
  } else {
    const codeMatch = rawMessage.match(/"code"\s*:\s*(\d{3})\b|\b(400|401|403|404|408|429|500|502|503|504)\b/);
    if (codeMatch) {
      statusCode = Number(codeMatch[1] || codeMatch[2]);
    }
  }

  return { statusCode, rawMessage };
}

function isNetworkGeminiError(err: unknown): boolean {
  const { rawMessage } = extractErrorInfo(err);
  return /fetch failed|ECONNRESET|ETIMEDOUT|ECONNREFUSED|ENOTFOUND|EAI_AGAIN|EPIPE|UND_ERR_|socket hang up|network|aborted|timeout/i.test(
    rawMessage
  );
}

function isOverloadGeminiError(err: unknown): boolean {
  const { statusCode, rawMessage } = extractErrorInfo(err);
  if (statusCode === 503) return true;
  return /503|UNAVAILABLE|high demand|overloaded|service unavailable/i.test(rawMessage);
}

function isRateLimitGeminiError(err: unknown): boolean {
  const { statusCode, rawMessage } = extractErrorInfo(err);
  if (statusCode === 429) return true;
  return /429|RESOURCE_EXHAUSTED|rate limit|too many requests|quota/i.test(rawMessage);
}

function extractRetryDelaySeconds(err: unknown): number | null {
  const { rawMessage } = extractErrorInfo(err);
  const secMatch = rawMessage.match(/retry in\s+(\d+(?:\.\d+)?)s|"retryDelay"\s*:\s*"(\d+)s"/i);
  if (secMatch) {
    const secs = Number(secMatch[1] || secMatch[2]);
    if (Number.isFinite(secs) && secs > 0) {
      return Math.min(65, Math.ceil(secs));
    }
  }
  return null;
}

function extractRetryDelayMs(err: unknown): number {
  const secs = extractRetryDelaySeconds(err);
  return (secs ?? 30) * 1000;
}

function isRetryableGeminiError(err: unknown): boolean {
  const { statusCode, rawMessage } = extractErrorInfo(err);
  if (
    statusCode === 503 ||
    statusCode === 429 ||
    statusCode === 500 ||
    statusCode === 502 ||
    statusCode === 504 ||
    statusCode === 408
  ) {
    return true;
  }
  if (isNetworkGeminiError(err)) return true;
  return /503|UNAVAILABLE|high demand|overloaded|429|RESOURCE_EXHAUSTED|rate limit|too many requests|quota|DEADLINE_EXCEEDED|INTERNAL/i.test(
    rawMessage
  );
}

function isAuthGeminiError(err: unknown): boolean {
  const { statusCode, rawMessage } = extractErrorInfo(err);
  if (statusCode === 401 || statusCode === 403) return true;
  return /401|403|API_KEY_INVALID|PERMISSION_DENIED|UNAUTHENTICATED/i.test(rawMessage);
}

function isNotFoundGeminiError(err: unknown): boolean {
  const { statusCode, rawMessage } = extractErrorInfo(err);
  if (statusCode === 404) return true;
  return /404|NOT_FOUND/i.test(rawMessage);
}

// Track per-model cooldowns after 429 quota limits so requests route immediately to healthy models
const modelCooldownUntil = new Map<string, number>();

async function callGeminiWithRetry<T>(
  operation: () => Promise<T>,
  maxRetries = 1,
  delayMs = 1500
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (err: unknown) {
      lastError = err;

      // Never waste retries on auth, 404, or per-minute 429 quota exhaustion (switch model immediately instead)
      if (isAuthGeminiError(err) || isNotFoundGeminiError(err) || isRateLimitGeminiError(err)) {
        throw err;
      }

      if (isRetryableGeminiError(err) && attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }

      throw err;
    }
  }

  throw lastError;
}

function selectRepresentativeError(primaryError: unknown, lastError: unknown): unknown {
  if (primaryError && isOverloadGeminiError(primaryError) && isRateLimitGeminiError(lastError)) {
    return primaryError;
  }
  return lastError;
}

export async function generateStructured<T>(params: {
  model: string;
  fallbackModel?: string;
  contents: unknown;
  systemInstruction: string;
  responseSchema: Record<string, unknown>;
}): Promise<{ data: T; modelUsed: string }> {
  const ai = getAiClient();
  const reciprocalFallback = params.model === MODEL_FLASH ? MODEL_LITE : MODEL_FLASH;
  const baseCandidates = [params.model, params.fallbackModel, reciprocalFallback].filter(
    (v, i, arr): v is string => Boolean(v) && arr.indexOf(v) === i
  );

  const now = Date.now();
  const healthyCandidates = baseCandidates.filter((m) => (modelCooldownUntil.get(m) ?? 0) <= now);
  const candidates = healthyCandidates.length > 0 ? healthyCandidates : [baseCandidates[0]];

  let primaryError: unknown = null;
  let lastError: unknown = null;

  for (let i = 0; i < candidates.length; i++) {
    const modelName = candidates[i];
    const retriesForModel = i === 0 ? 1 : 0;

    try {
      const parsed = await callGeminiWithRetry(
        async () => {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: params.contents as never,
            config: {
              systemInstruction: params.systemInstruction,
              responseMimeType: 'application/json',
              responseSchema: params.responseSchema as never,
              ...(modelName === MODEL_FLASH
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
            },
          });
          const rawText = response.text?.trim();
          if (!rawText) {
            throw new SyntaxError('Empty model response');
          }
          const text = extractJsonText(rawText);
          const parsed = JSON.parse(text) as Record<string, unknown>;
          if (!parsed || typeof parsed !== 'object' || Object.keys(parsed).length === 0) {
            throw new SyntaxError('Empty JSON object from model');
          }
          const requiredKeys = Array.isArray(params.responseSchema?.required)
            ? (params.responseSchema.required as string[])
            : [];
          const schemaProps =
            (params.responseSchema?.properties as Record<string, { type?: unknown }> | undefined) ?? {};
          const nonEmptyCollectionKeys = new Set([
            'questions',
            'phrases',
            'words',
            'grammarItems',
            'results',
            'itemResults',
          ]);
          const optionalEmptyStringKeys = new Set(['hintEs', 'microFeedbackEs']);
          for (const key of requiredKeys) {
            const val = parsed[key];
            if (val === undefined || val === null) {
              throw new SyntaxError(`Incomplete JSON response: missing ${key}`);
            }
            if (schemaProps[key]?.type === Type.ARRAY) {
              if (!Array.isArray(val)) {
                throw new SyntaxError(`Malformed JSON response: ${key} must be an array`);
              }
              if (nonEmptyCollectionKeys.has(key) && val.length === 0) {
                throw new SyntaxError(`Incomplete JSON response: ${key} is empty`);
              }
            }
            if (schemaProps[key]?.type === Type.STRING) {
              if (typeof val !== 'string') {
                throw new SyntaxError(`Malformed JSON response: ${key} must be a string`);
              }
              if (!optionalEmptyStringKeys.has(key) && val.trim().length === 0) {
                throw new SyntaxError(`Incomplete JSON response: ${key} is empty string`);
              }
            }
          }
          return parsed as T;
        },
        retriesForModel,
        1500
      );
      modelCooldownUntil.delete(modelName);
      return { data: parsed, modelUsed: modelName };
    } catch (err: unknown) {
      if (i === 0) {
        primaryError = err;
      }
      lastError = err;
      if (isAuthGeminiError(err)) {
        throw err;
      }

      if (isRateLimitGeminiError(err)) {
        const cooldownMs = extractRetryDelayMs(err);
        modelCooldownUntil.set(modelName, Date.now() + cooldownMs);
      }

      const canFallback =
        i < candidates.length - 1 &&
        (isRetryableGeminiError(err) || isNotFoundGeminiError(err) || err instanceof SyntaxError);

      if (canFallback) {
        continue;
      }

      throw selectRepresentativeError(primaryError, err);
    }
  }

  const finalError = selectRepresentativeError(primaryError, lastError);
  throw finalError instanceof Error ? finalError : new Error('No se pudo conectar con el servicio de IA.');
}

export function translateGeminiError(err: unknown): { status: number; message: string } {
  const { statusCode, rawMessage } = extractErrorInfo(err);

  if (rawMessage.includes('GEMINI_API_KEY')) {
    return {
      status: 503,
      message: 'El servicio de IA no está disponible en este momento. Intenta de nuevo más tarde.',
    };
  }
  if (isOverloadGeminiError(err)) {
    return {
      status: 503,
      message:
        'El servicio de IA está saturado por alta demanda en este momento (503). Puedes intentar de nuevo en unos minutos o continuar más tarde.',
    };
  }
  if (isRateLimitGeminiError(err)) {
    const waitSeconds = extractRetryDelaySeconds(err);
    return {
      status: 429,
      message: waitSeconds
        ? `Alcanzaste el límite temporal de peticiones por minuto (429). Espera unos ${waitSeconds} segundos y vuelve a intentar.`
        : 'Alcanzaste el límite temporal de peticiones por minuto (429). Espera unos segundos y vuelve a intentar.',
    };
  }
  if (isAuthGeminiError(err)) {
    return {
      status: 403,
      message: 'No se pudo validar el acceso al servicio de IA. Revisa la configuración e intenta de nuevo.',
    };
  }
  if (statusCode === 400 || /INVALID_ARGUMENT/i.test(rawMessage)) {
    return {
      status: 400,
      message: 'No se pudo procesar tu solicitud. Intenta de nuevo.',
    };
  }
  if (statusCode === 408 || statusCode === 504 || /DEADLINE_EXCEEDED|timeout|ETIMEDOUT/i.test(rawMessage)) {
    return {
      status: 504,
      message: 'La respuesta está tardando más de lo normal. Intenta de nuevo en unos segundos.',
    };
  }
  if (isNetworkGeminiError(err)) {
    return {
      status: 503,
      message: 'No se pudo conectar con el servicio de IA. Intenta de nuevo en unos segundos.',
    };
  }

  return {
    status: 500,
    message: 'Ocurrió un problema temporal con el servicio de IA. Intenta de nuevo en unos segundos.',
  };
}

export function handleApiError(res: Response, err: unknown) {
  const friendly = translateGeminiError(err);
  if (friendly.status >= 500 && friendly.status !== 503 && friendly.status !== 504) {
    console.error(`[DevFluent API] HTTP ${friendly.status}: ${friendly.message}`);
  } else {
    console.log(`[DevFluent API] Respuesta temporal (upstream ${friendly.status})`);
  }

  // Send HTTP 200 with { ok: false, errorCode, error } so the preview proxy never intercepts 503/504 into an empty {} body
  return res.status(200).json({
    ok: false,
    errorCode: friendly.status,
    error: friendly.message,
  });
}
