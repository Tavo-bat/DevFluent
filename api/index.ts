import express, { type Request, type Response } from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const MODEL_LITE = process.env.GEMINI_MODEL_LITE || 'gemini-3.5-flash-lite';
const MODEL_FLASH = process.env.GEMINI_MODEL_FLASH || 'gemini-4-hydrogen';

type ContextMode = 'mixed' | 'everyday' | 'tech';

let cachedAiClient: { apiKey: string; client: GoogleGenAI } | null = null;

function getAiClient(): GoogleGenAI {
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

function buildContextPrompt(contextMode: ContextMode = 'mixed'): string {
  const baseBan =
    'REGLA ESTRICTA E INQUEBRANTABLE: EVITA totalmente el inglés genérico de turista (aeropuertos, hoteles, pedir direcciones turísticas, restaurantes turísticos) y los ejemplos robóticos de libro de texto escolar. Todas las frases y situaciones en inglés deben sonar auténticas, actuales y reales.';

  if (contextMode === 'everyday') {
    return `${baseBan}
ENFOQUE OBLIGATORIO: "Cotidiano Real". Usa conversaciones naturales en la calle, con amigos o compañeros de estudio/trabajo, dar opiniones honestas, contar anécdotas, resolver imprevistos diarios, hablar de hobbies, planes, dinero o rutinas, e incluye expresiones informales reales (slang cotidiano útil y phrasal verbs naturales).`;
  }
  if (contextMode === 'tech') {
    return `${baseBan}
ENFOQUE OBLIGATORIO: "Tech y Software". Usa situaciones reales de análisis y desarrollo de software y entorno laboral técnico: daily standups, explicar un bug o bloqueo técnico, pull requests y code reviews, leer/redactar documentación, mensajes cortos por Slack/Teams, estimar tareas, trabajo en equipo ágil y entrevistas técnicas.`;
  }
  return `${baseBan}
ENFOQUE OBLIGATORIO: "Mixto". Combina de forma equilibrada situaciones reales del día a día (charlar con amigos/compañeros, dar opiniones, contar anécdotas, resolver imprevistos) con el entorno real de desarrollo de software (daily standups, bugs, code reviews, Slack/Teams, documentación, estimaciones y entrevistas técnicas).`;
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
  // If the primary model failed from upstream 503 saturation and the fallback only failed
  // because of per-minute 429 quota, report the true root cause (503 saturation) instead of 429.
  if (primaryError && isOverloadGeminiError(primaryError) && isRateLimitGeminiError(lastError)) {
    return primaryError;
  }
  return lastError;
}

async function generateStructured<T>(params: {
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
  // Only try non-cooled models when at least one healthy model exists; avoid firing doomed 429 fallback requests
  const candidates = healthyCandidates.length > 0 ? healthyCandidates : [baseCandidates[0]];

  let primaryError: unknown = null;
  let lastError: unknown = null;

  for (let i = 0; i < candidates.length; i++) {
    const modelName = candidates[i];
    // At most 1 quick retry (1.5s) on the primary model; 0 retries on fallback to preserve quota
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

function translateGeminiError(err: unknown): { status: number; message: string } {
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

function handleApiError(res: Response, err: unknown) {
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

export function createApiApp() {
  const app = express();
  app.use(express.json({ limit: '16mb' }));

  app.get(['/api/health', '/health'], (_req: Request, res: Response) => {
    res.json({
      ok: true,
      hasServerKey: Boolean(process.env.GEMINI_API_KEY),
      models: {
        lite: MODEL_LITE,
        flash: MODEL_FLASH,
      },
    });
  });

  // 1. Placement Test Generation (25 progressive CEFR questions: 5 per level A1-C1)
  app.post('/api/ai/placement/generate', async (req: Request, res: Response) => {
    try {
      const { contextMode = 'mixed' } = req.body as { contextMode?: ContextMode };
      const systemInstruction = `Eres un examinador certificado del MCER (CEFR) experto en inglés para hispanohablantes estudiantes de análisis y desarrollo de software.
Todas las instrucciones van en ESPAÑOL claro, natural y lingüísticamente exacto. El contenido evaluado va en INGLÉS natural y auténtico.
REGLA DE PRECISIÓN LINGÜÍSTICA OBLIGATORIA:
- Nunca llames "verbo auxiliar" al verbo "to be" cuando actúa como verbo principal (por ejemplo en "I am a backend developer", "She is at the office" o "They are ready": ahí es el verbo principal "to be"; solo es auxiliar cuando acompaña a otro verbo como en "I am working" o en voz pasiva).
- Usa consignas gramaticalmente exactas y directas (ej. "Completa con la forma correcta del verbo to be", "Elige la preposición adecuada", "Completa con el tiempo verbal correcto").
- NO incluyas pistas ni ayudas que delaten la respuesta correcta.
${buildContextPrompt(contextMode)}`;

      const prompt = `Genera un Test de Nivel Inicial progresivo de EXACTAMENTE 25 preguntas ordenadas de menor a mayor dificultad (estándar Cambridge Placement / EF SET):
- 5 preguntas de nivel A1 (q1 a q5)
- 5 preguntas de nivel A2 (q6 a q10)
- 5 preguntas de nivel B1 (q11 a q15)
- 5 preguntas de nivel B2 (q16 a q20)
- 5 preguntas de nivel C1 (q21 a q25)

En cada bloque de 5 preguntas, evalúa distintas áreas (Gramática, Vocabulario, Preposiciones, Phrasal verbs, Uso natural) y combina:
- 3 preguntas de selección múltiple (type: "multiple_choice") con EXACTAMENTE 4 opciones plausibles en "options" (donde expectedAnswer coincide exactamente con la opción correcta).
- 2 preguntas de respuesta escrita breve (mezcla entre "fill_blank", "error_correction" y "translation"), con "options": [].

REGLAS DE CALIDAD:
- Mantén cada enunciado conciso, claro, sin errores de terminología gramatical y 100% alineado al contexto elegido.
- Sin pistas (no reveles el tiempo verbal exacto ni des pistas que regalen la respuesta).
- Sin repeticiones entre preguntas y sin inglés genérico de turista.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                targetLevel: { type: Type.STRING, description: 'Exactamente A1, A2, B1, B2 o C1' },
                type: {
                  type: Type.STRING,
                  description: 'multiple_choice, fill_blank, error_correction, o translation',
                },
                skillTagEs: {
                  type: Type.STRING,
                  description: 'Etiqueta corta en español: Gramática, Vocabulario, Preposiciones, Phrasal verbs o Uso natural',
                },
                instructionEs: { type: Type.STRING, description: 'Consigna clara, precisa y sin pistas en español' },
                promptText: {
                  type: Type.STRING,
                  description: 'Frase con hueco ___, frase con error o frase en español a traducir',
                },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '4 opciones solo cuando type es multiple_choice; arreglo vacío [] en los demás tipos',
                },
                expectedAnswer: { type: Type.STRING, description: 'Respuesta correcta exacta en inglés' },
              },
              required: [
                'id',
                'targetLevel',
                'type',
                'skillTagEs',
                'instructionEs',
                'promptText',
                'options',
                'expectedAnswer',
              ],
            },
          },
        },
        required: ['questions'],
      };

      const { data, modelUsed } = await generateStructured<{ questions: unknown[] }>({
        model: MODEL_LITE,
        contents: prompt,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({ ...data, modelUsed });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 2. Placement Test Evaluation (Flash)
  app.post('/api/ai/placement/evaluate', async (req: Request, res: Response) => {
    try {
      const { contextMode = 'mixed', submissions } = req.body as {
        contextMode?: ContextMode;
        submissions: Array<{
          targetLevel: string;
          type: string;
          promptText: string;
          expectedAnswer: string;
          userAnswer: string;
        }>;
      };

      const systemInstruction = `Eres un evaluador certificado del MCER (CEFR) especializado en hispanohablantes que estudian desarrollo de software.
Sé justo, preciso y alentador: en preguntas escritas acepta sinónimos y contracciones naturales en inglés; en selección múltiple valida la opción correcta.
Cuando una respuesta sea "(omitida - no estoy seguro)" o "(sin respuesta)", márcala como isCorrect: false y ofrece una explicación breve y clara de la respuesta correcta (el usuario eligió no adivinar al azar).
Cuida la precisión lingüística en tus explicaciones (por ejemplo, nunca llames "verbo auxiliar" al verbo "to be" cuando es verbo principal).
Responde siempre en ESPAÑOL. Mantén cada feedbackEs en 1 frase corta y concreta para que el reporte de 25 preguntas sea ágil y fácil de leer.`;

      const prompt = `Evalúa este test de nivelación MCER de ${submissions.length} preguntas (${contextMode}):
${JSON.stringify(submissions)}

Criterio de ubicación MCER:
- Analiza el dominio progresivo por nivel (A1, A2, B1, B2, C1). Un nivel se considera consolidado cuando acierta al menos 4 de 5 preguntas de ese nivel (o 75%+) de forma consistente.
- Las preguntas marcadas como "(omitida - no estoy seguro)" indican honestamente el techo actual del estudiante: úsalas para ubicar con exactitud el nivel donde debe comenzar su ruta.
- Recomienda el nivel adecuado donde el estudiante debe iniciar su ruta (A1, A2, B1, B2 o C1).
- Devuelve: recommendedLevel, scorePercent (0-100), summaryEs (2-3 frases claras), strengthsEs (2-3 puntos), focusAreasEs (2-3 puntos), y itemResults con exactamente ${submissions.length} elementos en el mismo orden.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          recommendedLevel: { type: Type.STRING, description: 'Exactamente A1, A2, B1, B2 o C1' },
          scorePercent: { type: Type.INTEGER },
          summaryEs: { type: Type.STRING },
          strengthsEs: { type: Type.ARRAY, items: { type: Type.STRING } },
          focusAreasEs: { type: Type.ARRAY, items: { type: Type.STRING } },
          itemResults: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                targetLevel: { type: Type.STRING },
                isCorrect: { type: Type.BOOLEAN },
                betterAnswer: { type: Type.STRING },
                feedbackEs: { type: Type.STRING },
              },
              required: ['targetLevel', 'isCorrect', 'betterAnswer', 'feedbackEs'],
            },
          },
        },
        required: ['recommendedLevel', 'scorePercent', 'summaryEs', 'strengthsEs', 'focusAreasEs', 'itemResults'],
      };

      const { data, modelUsed } = await generateStructured<Record<string, unknown>>({
        model: MODEL_LITE,
        fallbackModel: MODEL_FLASH,
        contents: prompt,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({ ...data, modelUsed });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 3. Grammar / Topic Validation Active Recall Quiz Generation (Lite)
  app.post('/api/ai/quiz/generate', async (req: Request, res: Response) => {
    try {
      const {
        level = 'A2',
        contextMode = 'mixed',
        topicTitle,
        topicRule,
        recentPrompts = [],
        count = 5,
      } = req.body as {
        level?: string;
        contextMode?: ContextMode;
        topicTitle?: string;
        topicRule?: string;
        recentPrompts?: string[];
        count?: number;
      };

      const systemInstruction = `Eres un tutor de inglés basado en Recuerdo Activo (Active Recall) para hispanohablantes estudiantes de desarrollo de software.
Todas las instrucciones, pistas y explicaciones deben estar en ESPAÑOL. Las frases objetivo van en INGLÉS auténtico.
${buildContextPrompt(contextMode)}`;

      const topicFocus = topicTitle
        ? `TEMA OBLIGATORIO A EVALUAR: "${topicTitle}". Regla clave: ${topicRule || ''}. Las ${count} preguntas deben poner a prueba directamente este tema.`
        : `Nivel objetivo: ${level}. Mezcla gramática práctica, tiempos verbales, preposiciones, phrasal verbs y conectores propios del nivel ${level}.`;

      const avoidBlock =
        recentPrompts.length > 0
          ? `NUNCA repitas ni parafrasees casi igual estas preguntas recientes:\n- ${recentPrompts.slice(0, 15).join('\n- ')}`
          : '';

      const prompt = `Genera exactamente ${count} ejercicios variados de Recuerdo Activo para nivel ${level}.
${topicFocus}
${avoidBlock}

Incluye una mezcla equilibrada de estos 4 tipos:
1. "fill_blank": Oración en inglés con un hueco representado por "___". SIN opciones múltiples; el estudiante escribe la palabra o frase exacta. En hintEs da la palabra base o pista conceptual en español.
2. "error_correction": Oración en inglés con UN error realista típico de hispanohablantes. El estudiante escribe la oración corregida completa.
3. "translation": Expresión natural en español (cotidiana o tech según contexto) para traducir a un inglés natural (no literal).
4. "word_order": Una oración natural en inglés (6 a 10 palabras). Devuelve "scrambledWords" con todas las palabras desordenadas en un arreglo exacto (sin perder ni duplicar ninguna).

Asegúrate de que en "word_order", unir las palabras de "scrambledWords" en el orden correcto forme exactamente "expectedAnswer".`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                type: { type: Type.STRING, description: 'fill_blank | error_correction | translation | word_order' },
                instructionEs: { type: Type.STRING },
                promptText: { type: Type.STRING },
                scrambledWords: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Solo con palabras cuando type es word_order; arreglo vacío en los demás tipos',
                },
                hintEs: { type: Type.STRING },
                expectedAnswer: { type: Type.STRING },
                errorCategory: { type: Type.STRING, description: 'grammar | vocabulary | prepositions' },
              },
              required: [
                'id',
                'type',
                'instructionEs',
                'promptText',
                'scrambledWords',
                'hintEs',
                'expectedAnswer',
                'errorCategory',
              ],
            },
          },
        },
        required: ['questions'],
      };

      const { data, modelUsed } = await generateStructured<{ questions: unknown[] }>({
        model: MODEL_LITE,
        contents: prompt,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({ ...data, modelUsed });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 4. Active Recall Quiz Flexible Grading (Lite)
  app.post('/api/ai/quiz/grade', async (req: Request, res: Response) => {
    try {
      const { level = 'A2', items } = req.body as {
        level?: string;
        items: Array<{
          id: string;
          type: string;
          promptText: string;
          expectedAnswer: string;
          userAnswer: string;
          errorCategory: string;
        }>;
      };

      const systemInstruction = `Eres un evaluador preciso y empático de inglés para hispanohablantes (nivel ${level}).
Evalúa las respuestas con criterio real: acepta contracciones válidas (I'm / I am, don't / do not), puntuación menor opcional y sinónimos 100% naturales que cumplan la regla evaluada. Marca incorrecto si hay error gramatical, preposición equivocada o calco literal del español.
Explica SIEMPRE en ESPAÑOL claro, directo y sin rodeos.`;

      const prompt = `Califica cada respuesta del estudiante:
${JSON.stringify(items, null, 2)}

Para cada ítem, indica si es correcto (isCorrect), la mejor respuesta natural (correctedSentence — la oración completa corregida en inglés), una explicación clara en español (explanationEs), y si hubo error, clasifícalo en grammar, vocabulary o prepositions.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          results: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                isCorrect: { type: Type.BOOLEAN },
                correctedSentence: { type: Type.STRING },
                nativeAlternative: { type: Type.STRING },
                explanationEs: { type: Type.STRING },
                errorCategory: { type: Type.STRING, description: 'grammar | vocabulary | prepositions' },
              },
              required: ['id', 'isCorrect', 'correctedSentence', 'nativeAlternative', 'explanationEs', 'errorCategory'],
            },
          },
        },
        required: ['results'],
      };

      const { data, modelUsed } = await generateStructured<{ results: unknown[] }>({
        model: MODEL_LITE,
        contents: prompt,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({ ...data, modelUsed });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 5. Pronunciation & Shadowing Phrase Generation (Lite)
  app.post('/api/ai/pronunciation/generate', async (req: Request, res: Response) => {
    try {
      const { level = 'A2', contextMode = 'mixed', recentPrompts = [] } = req.body as {
        level?: string;
        contextMode?: ContextMode;
        recentPrompts?: string[];
      };

      const systemInstruction = `Eres un coach de pronunciación y shadowing de inglés para hispanohablantes que estudian desarrollo de software.
Las explicaciones y consejos fonéticos van en ESPAÑOL. Las frases objetivo van en INGLÉS natural.
${buildContextPrompt(contextMode)}`;

      const avoidBlock =
        recentPrompts.length > 0
          ? `Evita repetir estas frases recientes:\n- ${recentPrompts.slice(0, 12).join('\n- ')}`
          : '';

      const prompt = `Genera 3 frases realistas para practicar pronunciación y shadowing en nivel ${level}.
Cuando el contexto sea "tech" o "mixed", incluye términos técnicos reales que suelen pronunciarse mal en español (ej: cache, queue, query, asynchronous, architecture, deprecated, boolean, regex, feature, schedule, throughput, agile, deployment, environment, issue).
${avoidBlock}

Para cada frase devuelve:
- sentence: la frase en inglés (entre 7 y 16 palabras).
- translationEs: traducción natural al español.
- contextTagEs: etiqueta corta del escenario (ej. "Daily standup", "Code review", "Charla con amigos").
- focusWords: 2 a 4 palabras clave de la frase con su pronunciación aproximada amigable y consejo corto en español.
- tipEs: consejo breve de entonación o linking (enlace de palabras) en español.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          phrases: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                sentence: { type: Type.STRING },
                translationEs: { type: Type.STRING },
                contextTagEs: { type: Type.STRING },
                tipEs: { type: Type.STRING },
                focusWords: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      word: { type: Type.STRING },
                      phoneticHint: { type: Type.STRING },
                      noteEs: { type: Type.STRING },
                    },
                    required: ['word', 'phoneticHint', 'noteEs'],
                  },
                },
              },
              required: ['id', 'sentence', 'translationEs', 'contextTagEs', 'tipEs', 'focusWords'],
            },
          },
        },
        required: ['phrases'],
      };

      const { data, modelUsed } = await generateStructured<{ phrases: unknown[] }>({
        model: MODEL_LITE,
        contents: prompt,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({ ...data, modelUsed });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 6. Multimodal Pronunciation Evaluation (Flash)
  app.post('/api/ai/pronunciation/evaluate', async (req: Request, res: Response) => {
    try {
      const { audioBase64, mimeType = 'audio/webm', targetSentence, level = 'A2', accent = 'en-US' } = req.body as {
        audioBase64: string;
        mimeType?: string;
        targetSentence: string;
        level?: string;
        accent?: string;
      };

      if (!audioBase64) {
        return res.status(400).json({ error: 'No se recibió audio para evaluar.' });
      }

      const systemInstruction = `Eres un fonetista y coach de pronunciación de inglés especializado en ayudar a hispanohablantes (nivel ${level}, acento de referencia ${accent}).
Escucha con atención el audio grabado y compáralo con la frase objetivo.
Evalúa honestamente: si el audio está en silencio, inaudible o dice algo completamente distinto, refleja eso con claridad y una puntuación baja.
Todas tus explicaciones y consejos de articulación (posición de lengua, labios, vibración, acento tónico, vocales cortas/largas) deben estar en ESPAÑOL claro y práctico.`;

      const cleanMime = mimeType.split(';')[0] || 'audio/webm';

      const contents = {
        parts: [
          {
            inlineData: {
              mimeType: cleanMime,
              data: audioBase64,
            },
          },
          {
            text: `Frase objetivo que el estudiante intentó pronunciar:
"${targetSentence}"

Analiza el audio y devuelve:
1. heardTranscript: lo que realmente escuchaste en el audio.
2. overallScore (0-100), pronunciationScore (0-100), intonationScore (0-100), fluencyScore (0-100).
3. summaryEs: evaluación directa y constructiva en español (2-3 frases).
4. unclearWords: lista exacta de palabras que sonaron poco claras, omitidas o con fuerte interferencia del español, explicando en español qué sonó mal y cómo mover lengua/labios/acento para corregirlo.
5. strengthsEs: 1 o 2 aspectos que sonaron bien.`,
          },
        ],
      };

      const schema = {
        type: Type.OBJECT,
        properties: {
          heardTranscript: { type: Type.STRING },
          overallScore: { type: Type.INTEGER },
          pronunciationScore: { type: Type.INTEGER },
          intonationScore: { type: Type.INTEGER },
          fluencyScore: { type: Type.INTEGER },
          summaryEs: { type: Type.STRING },
          strengthsEs: { type: Type.ARRAY, items: { type: Type.STRING } },
          unclearWords: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                word: { type: Type.STRING },
                issueEs: { type: Type.STRING },
                howToFixEs: { type: Type.STRING },
                phoneticGuide: { type: Type.STRING },
              },
              required: ['word', 'issueEs', 'howToFixEs', 'phoneticGuide'],
            },
          },
        },
        required: [
          'heardTranscript',
          'overallScore',
          'pronunciationScore',
          'intonationScore',
          'fluencyScore',
          'summaryEs',
          'strengthsEs',
          'unclearWords',
        ],
      };

      const { data, modelUsed } = await generateStructured<Record<string, unknown>>({
        model: MODEL_FLASH,
        contents,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({ ...data, modelUsed });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 7. Writing Challenge Prompt Generation (Lite)
  app.post('/api/ai/writing/prompt', async (req: Request, res: Response) => {
    try {
      const { level = 'A2', contextMode = 'mixed', recentPrompts = [] } = req.body as {
        level?: string;
        contextMode?: ContextMode;
        recentPrompts?: string[];
      };

      const systemInstruction = `Eres un mentor de escritura práctica en inglés para hispanohablantes que estudian desarrollo de software.
La consigna del reto va en ESPAÑOL. Las expresiones útiles de ayuda van en INGLÉS con traducción breve.
${buildContextPrompt(contextMode)}`;

      const avoidBlock =
        recentPrompts.length > 0
          ? `Evita proponer estos retos recientes:\n- ${recentPrompts.slice(0, 10).join('\n- ')}`
          : '';

      const prompt = `Crea 1 reto corto y realista de redacción en inglés para nivel ${level}.
Ejemplos del tono esperado según el contexto: describir un bug en un ticket, responder a un compañero por Slack sobre un PR, justificar una decisión técnica breve, o contarle a un amigo por chat cómo te fue esta semana o resolver un imprevisto cotidiano.
${avoidBlock}`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          titleEs: { type: Type.STRING },
          scenarioEs: { type: Type.STRING, description: 'Situación realista y qué debe escribir el estudiante (2-3 líneas en español)' },
          channelLabel: { type: Type.STRING, description: 'Ej. Slack del equipo, Ticket de Jira, WhatsApp con un amigo, Comentario en PR' },
          suggestedWordRange: { type: Type.STRING, description: 'Ej. 35 - 65 palabras' },
          usefulChunks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                en: { type: Type.STRING },
                es: { type: Type.STRING },
              },
              required: ['en', 'es'],
            },
          },
        },
        required: ['titleEs', 'scenarioEs', 'channelLabel', 'suggestedWordRange', 'usefulChunks'],
      };

      const { data, modelUsed } = await generateStructured<Record<string, unknown>>({
        model: MODEL_LITE,
        contents: prompt,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({
        ...data,
        usefulChunks: Array.isArray(data.usefulChunks) ? data.usefulChunks : [],
        modelUsed,
      });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 8. Writing Deep Evaluation (Flash)
  app.post('/api/ai/writing/evaluate', async (req: Request, res: Response) => {
    try {
      const { userText, scenarioEs, level = 'A2', contextMode = 'mixed' } = req.body as {
        userText: string;
        scenarioEs: string;
        level?: string;
        contextMode?: ContextMode;
      };

      if (!userText || !userText.trim()) {
        return res.status(400).json({ error: 'Escribe tu respuesta en inglés antes de evaluar.' });
      }

      const systemInstruction = `Eres un editor y tutor de inglés experto en detectar calcos del español y mejorar la naturalidad de estudiantes hispanohablantes de software (nivel ${level}).
${buildContextPrompt(contextMode)}
Explica todo en ESPAÑOL claro y pedagógico.`;

      const prompt = `Reto propuesto: ${scenarioEs}
Texto escrito por el estudiante:
"""
${userText}
"""

Evalúa el texto y entrega:
1. score (0-100)
2. correctedVersion: la versión del estudiante corregida de forma natural manteniendo su idea original.
3. nativeAlternative: cómo lo escribiría un hablante nativo (o desarrollador senior si es contexto tech) de manera aún más fluida y concisa.
4. overallFeedbackEs: comentario general útil en español (qué funcionó bien y qué priorizar).
5. errors: lista detallada de cada error real encontrado, con category ("grammar" | "vocabulary" | "prepositions"), original, correction y explanationEs.
6. suggestedFlashcards: 1 o 2 chunks útiles (front: inglés, back: español, example: frase de ejemplo) para practicar en SRS.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.INTEGER },
          correctedVersion: { type: Type.STRING },
          nativeAlternative: { type: Type.STRING },
          overallFeedbackEs: { type: Type.STRING },
          errors: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING, description: 'grammar | vocabulary | prepositions' },
                original: { type: Type.STRING },
                correction: { type: Type.STRING },
                explanationEs: { type: Type.STRING },
              },
              required: ['category', 'original', 'correction', 'explanationEs'],
            },
          },
          suggestedFlashcards: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                front: { type: Type.STRING },
                back: { type: Type.STRING },
                example: { type: Type.STRING },
              },
              required: ['front', 'back', 'example'],
            },
          },
        },
        required: ['score', 'correctedVersion', 'nativeAlternative', 'overallFeedbackEs', 'errors', 'suggestedFlashcards'],
      };

      const { data, modelUsed } = await generateStructured<Record<string, unknown>>({
        model: MODEL_FLASH,
        contents: prompt,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({
        ...data,
        score: typeof data.score === 'number' ? data.score : 0,
        correctedVersion: typeof data.correctedVersion === 'string' ? data.correctedVersion : userText,
        nativeAlternative: typeof data.nativeAlternative === 'string' ? data.nativeAlternative : '',
        overallFeedbackEs: typeof data.overallFeedbackEs === 'string' ? data.overallFeedbackEs : '',
        errors: Array.isArray(data.errors) ? data.errors : [],
        suggestedFlashcards: Array.isArray(data.suggestedFlashcards) ? data.suggestedFlashcards : [],
        modelUsed,
      });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 9. Roleplay Start (Lite)
  app.post('/api/ai/roleplay/start', async (req: Request, res: Response) => {
    try {
      const { level = 'A2', contextMode = 'mixed', scenarioTitle, scenarioBrief } = req.body as {
        level?: string;
        contextMode?: ContextMode;
        scenarioTitle: string;
        scenarioBrief: string;
      };

      const systemInstruction = `Eres un compañero de conversación realista en inglés para un estudiante hispanohablante de desarrollo de software (nivel ${level}).
${buildContextPrompt(contextMode)}
Mantén tus turnos breves (1 a 3 frases máximo), naturales y conversacionales, como una persona real hablando en persona o en videollamada.`;

      const prompt = `Inicia una mini-conversación guiada de máximo 5 turnos para este escenario:
Título: ${scenarioTitle}
Contexto: ${scenarioBrief}

Devuelve:
- aiRoleEs: quién eres en español (ej. "Tech Lead del equipo", "Compañero de clase", "Amigo cercano").
- goalEs: objetivo concreto del estudiante en estos 5 turnos (en español).
- openingMessageEn: tu primera intervención natural en inglés para abrir la charla (breve, con una pregunta abierta clara).
- vocabHint: 3 frases/chunks breves en inglés con traducción corta al español por si el estudiante se bloquea.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          aiRoleEs: { type: Type.STRING },
          goalEs: { type: Type.STRING },
          openingMessageEn: { type: Type.STRING },
          vocabHint: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                en: { type: Type.STRING },
                es: { type: Type.STRING },
              },
              required: ['en', 'es'],
            },
          },
        },
        required: ['aiRoleEs', 'goalEs', 'openingMessageEn', 'vocabHint'],
      };

      const { data, modelUsed } = await generateStructured<Record<string, unknown>>({
        model: MODEL_LITE,
        contents: prompt,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({ ...data, modelUsed });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 10. Roleplay Turn (Lite for text, Flash for multimodal audio)
  app.post('/api/ai/roleplay/turn', async (req: Request, res: Response) => {
    try {
      const {
        level = 'A2',
        contextMode = 'mixed',
        scenarioTitle,
        aiRoleEs,
        history,
        userText,
        audioBase64,
        mimeType = 'audio/webm',
        turnNumber = 1,
        maxTurns = 5,
      } = req.body as {
        level?: string;
        contextMode?: ContextMode;
        scenarioTitle: string;
        aiRoleEs: string;
        history: Array<{ role: 'ai' | 'user'; text: string }>;
        userText?: string;
        audioBase64?: string;
        mimeType?: string;
        turnNumber?: number;
        maxTurns?: number;
      };

      const isAudio = Boolean(audioBase64);
      const isLastTurn = turnNumber >= maxTurns;

      const systemInstruction = `Actúas como "${aiRoleEs}" en una mini-conversación realista de ${maxTurns} turnos ("${scenarioTitle}") con un estudiante hispanohablante de nivel ${level}.
${buildContextPrompt(contextMode)}
Responde en inglés de forma breve y natural (1 a 3 frases).
${isLastTurn ? 'Este es el ÚLTIMO turno del intercambio: cierra la conversación de manera cordial y natural sin abrir un tema nuevo.' : 'Continúa la conversación con fluidez y haz una pregunta o comentario que invite al siguiente turno.'}`;

      const transcriptText = history
        .map((m) => `${m.role === 'ai' ? 'AI' : 'Estudiante'}: ${m.text}`)
        .join('\n');

      const instructionText = `Historial hasta ahora (Turno actual del estudiante: ${turnNumber}/${maxTurns}):
${transcriptText}

${isAudio ? 'Escucha el audio adjunto del estudiante, transcríbelo fielmente en "userTranscript", y responde en tu rol.' : `Mensaje del estudiante: "${userText}"`}

Devuelve JSON con:
- userTranscript: lo que dijo/escribió el estudiante.
- aiReply: tu respuesta natural en inglés (breve).
- microFeedbackEs: un consejo ultra breve en español (máximo 1 frase) solo si hubo un error notable en este turno, o un refuerzo breve positivo si estuvo natural.
- nextVocabHint: ${isLastTurn ? 'arreglo vacío' : '3 chunks útiles en inglés con traducción corta al español para ayudarle a responder al siguiente turno'}.`;

      const contents = isAudio
        ? {
            parts: [
              {
                inlineData: {
                  mimeType: mimeType.split(';')[0] || 'audio/webm',
                  data: audioBase64!,
                },
              },
              { text: instructionText },
            ],
          }
        : instructionText;

      const schema = {
        type: Type.OBJECT,
        properties: {
          userTranscript: { type: Type.STRING },
          aiReply: { type: Type.STRING },
          microFeedbackEs: { type: Type.STRING },
          nextVocabHint: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                en: { type: Type.STRING },
                es: { type: Type.STRING },
              },
              required: ['en', 'es'],
            },
          },
        },
        required: ['userTranscript', 'aiReply', 'microFeedbackEs', 'nextVocabHint'],
      };

      const { data, modelUsed } = await generateStructured<Record<string, unknown>>({
        model: isAudio ? MODEL_FLASH : MODEL_LITE,
        contents,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({ ...data, modelUsed });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 11. Roleplay Final Summary Card (Flash)
  app.post('/api/ai/roleplay/summary', async (req: Request, res: Response) => {
    try {
      const { level = 'A2', scenarioTitle, history } = req.body as {
        level?: string;
        scenarioTitle: string;
        history: Array<{ role: 'ai' | 'user'; text: string }>;
      };

      const systemInstruction = `Eres un evaluador de conversación en inglés para hispanohablantes estudiantes de desarrollo de software (nivel ${level}).
Analiza exclusivamente las intervenciones del estudiante en este diálogo de 5 turnos. Todas las explicaciones deben estar en ESPAÑOL claro.`;

      const dialogue = history
        .map((m) => `${m.role === 'ai' ? 'Interlocutor' : 'Estudiante'}: ${m.text}`)
        .join('\n');

      const prompt = `Escenario: ${scenarioTitle}
Diálogo completo:
${dialogue}

Entrega una tarjeta resumen en JSON con:
- fluencyScore (0-100)
- summaryEs: evaluación general de comunicación y naturalidad (2-3 frases).
- strengthsEs: 2 aciertos concretos del estudiante.
- keyCorrections: lista de errores reales detectados en las respuestas del estudiante (original, correction, explanationEs, category: "grammar" | "vocabulary" | "prepositions").
- nativeUpgrades: 2 frases que el estudiante dijo bien pero podrían sonar aún más nativas/profesionales (original, upgrade, noteEs).`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          fluencyScore: { type: Type.INTEGER },
          summaryEs: { type: Type.STRING },
          strengthsEs: { type: Type.ARRAY, items: { type: Type.STRING } },
          keyCorrections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING, description: 'grammar | vocabulary | prepositions' },
                original: { type: Type.STRING },
                correction: { type: Type.STRING },
                explanationEs: { type: Type.STRING },
              },
              required: ['category', 'original', 'correction', 'explanationEs'],
            },
          },
          nativeUpgrades: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                original: { type: Type.STRING },
                upgrade: { type: Type.STRING },
                noteEs: { type: Type.STRING },
              },
              required: ['original', 'upgrade', 'noteEs'],
            },
          },
        },
        required: ['fluencyScore', 'summaryEs', 'strengthsEs', 'keyCorrections', 'nativeUpgrades'],
      };

      const { data, modelUsed } = await generateStructured<Record<string, unknown>>({
        model: MODEL_LITE,
        fallbackModel: MODEL_FLASH,
        contents: prompt,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({ ...data, modelUsed });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 12. Quick 10-Minute Interleaving Session Bundle (Lite)
  app.post('/api/ai/quick-session/generate', async (req: Request, res: Response) => {
    try {
      const { level = 'A2', contextMode = 'mixed', recentPrompts = [] } = req.body as {
        level?: string;
        contextMode?: ContextMode;
        recentPrompts?: string[];
      };

      const systemInstruction = `Eres el diseñador de una "Sesión Rápida de 10 minutos" con técnica de interleaving (mezcla de habilidades) para un estudiante hispanohablante de desarrollo de software (nivel ${level}).
Todas las consignas y explicaciones van en ESPAÑOL. Los ejercicios van en INGLÉS auténtico.
${buildContextPrompt(contextMode)}`;

      const avoidBlock =
        recentPrompts.length > 0
          ? `No repitas estas consignas recientes:\n- ${recentPrompts.slice(0, 10).join('\n- ')}`
          : '';

      const prompt = `Genera un paquete compacto de sesión rápida de 3 bloques para nivel ${level}:
1. grammarItems: 2 ejercicios breves de Recuerdo Activo (1 fill_blank sin opciones y 1 error_correction o translation).
2. voicePhrase: 1 frase realista para shadowing/pronunciación (incluye scrambledWords por si el usuario está en Modo Silencioso y la resuelve escuchando y armando la frase).
3. microWriting: 1 mini reto de escritura (20-45 palabras) con 2 chunks útiles.
${avoidBlock}`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          grammarItems: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                type: { type: Type.STRING, description: 'fill_blank | error_correction | translation' },
                instructionEs: { type: Type.STRING },
                promptText: { type: Type.STRING },
                hintEs: { type: Type.STRING },
                expectedAnswer: { type: Type.STRING },
                errorCategory: { type: Type.STRING, description: 'grammar | vocabulary | prepositions' },
              },
              required: ['id', 'type', 'instructionEs', 'promptText', 'hintEs', 'expectedAnswer', 'errorCategory'],
            },
          },
          voicePhrase: {
            type: Type.OBJECT,
            properties: {
              sentence: { type: Type.STRING },
              translationEs: { type: Type.STRING },
              tipEs: { type: Type.STRING },
              scrambledWords: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['sentence', 'translationEs', 'tipEs', 'scrambledWords'],
          },
          microWriting: {
            type: Type.OBJECT,
            properties: {
              titleEs: { type: Type.STRING },
              scenarioEs: { type: Type.STRING },
              usefulChunks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    en: { type: Type.STRING },
                    es: { type: Type.STRING },
                  },
                  required: ['en', 'es'],
                },
              },
            },
            required: ['titleEs', 'scenarioEs', 'usefulChunks'],
          },
        },
        required: ['grammarItems', 'voicePhrase', 'microWriting'],
      };

      const { data, modelUsed } = await generateStructured<Record<string, unknown>>({
        model: MODEL_LITE,
        contents: prompt,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({ ...data, modelUsed });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 13. Vocabulary Set Generation (Lite)
  app.post('/api/ai/vocabulary/generate', async (req: Request, res: Response) => {
    try {
      const {
        level = 'A1',
        contextMode = 'mixed',
        category = 'all',
        excludeWords = [],
      } = req.body as {
        level?: string;
        contextMode?: ContextMode;
        category?: 'all' | 'everyday' | 'tech' | 'phrasal' | 'connectors';
        excludeWords?: string[];
      };

      const categoryHint =
        category === 'everyday'
          ? 'Enfócate en expresiones y palabras cotidianas muy usadas en conversaciones reales.'
          : category === 'tech'
            ? 'Enfócate en vocabulario clave de desarrollo de software, comunicación técnica y trabajo en equipo.'
            : category === 'phrasal'
              ? 'Enfócate en phrasal verbs de altísima frecuencia tanto cotidianos como técnicos.'
              : category === 'connectors'
                ? 'Enfócate en conectores y marcadores del discurso para unir ideas con naturalidad.'
                : 'Combina palabras útiles, expresiones cotidianas, phrasal verbs y conectores según el enfoque activo.';

      const avoidBlock =
        excludeWords.length > 0
          ? `\nNO repitas ninguna de estas palabras/expresiones ya vistas: ${excludeWords.slice(0, 35).join(', ')}.`
          : '';

      const systemInstruction = `Eres un coach de vocabulario en inglés para hispanohablantes estudiantes de análisis y desarrollo de software (nivel ${level}).
Explicaciones, significados y notas de uso en ESPAÑOL claro y práctico; palabras y ejemplos en INGLÉS auténtico.
${buildContextPrompt(contextMode)}`;

      const prompt = `Genera un set de 6 palabras o expresiones clave de nivel ${level} para aprender y practicar.
${categoryHint}
Cada palabra debe incluir:
- word: la palabra o expresión en inglés (1 a 4 palabras).
- phonetic: transcripción fonética aproximada (IPA) para orientar la pronunciación.
- partOfSpeechEs: categoría gramatical en español (ej. Verbo, Sustantivo, Adjetivo, Phrasal verb, Conector, Expresión).
- meaningEs: significado claro y directo en español.
- usageNoteEs: 1 frase breve en español explicando cuándo usarla o advirtiendo si hay un falso amigo común.
- exampleEn: 1 oración real y natural en inglés que use EXACTAMENTE esa palabra/expresión.
- exampleEs: traducción natural al español de exampleEn.
- category: exactamente "everyday", "tech", "phrasal" o "connectors".
${avoidBlock}`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          words: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                word: { type: Type.STRING },
                phonetic: { type: Type.STRING },
                partOfSpeechEs: { type: Type.STRING },
                meaningEs: { type: Type.STRING },
                usageNoteEs: { type: Type.STRING },
                exampleEn: { type: Type.STRING },
                exampleEs: { type: Type.STRING },
                category: { type: Type.STRING, description: 'everyday | tech | phrasal | connectors' },
              },
              required: [
                'id',
                'word',
                'phonetic',
                'partOfSpeechEs',
                'meaningEs',
                'usageNoteEs',
                'exampleEn',
                'exampleEs',
                'category',
              ],
            },
          },
        },
        required: ['words'],
      };

      const { data, modelUsed } = await generateStructured<{ words: unknown[] }>({
        model: MODEL_LITE,
        contents: prompt,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({ ...data, modelUsed });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 14. Listening Comprehension Lab (audio-first without visible text)
  app.post('/api/ai/listening/generate', async (req: Request, res: Response) => {
    try {
      const { level = 'A2', contextMode = 'mixed', recentPrompts = [] } = req.body as {
        level?: string;
        contextMode?: ContextMode;
        recentPrompts?: string[];
      };

      const systemInstruction = `Eres un diseñador pedagógico de comprensión auditiva en inglés real para hispanohablantes estudiantes de desarrollo de software.
El audio (transcriptEn) debe sonar 100% como habla natural y espontánea (contracciones, ritmo hablado real, nada robótico ni de libro de texto escolar).
Las preguntas de comprensión, sus opciones y explicaciones van en ESPAÑOL claro, directo y sin jerga innecesaria.
${buildContextPrompt(contextMode)}`;

      const avoidBlock =
        recentPrompts.length > 0
          ? `Evita repetir estos temas o títulos recientes:\n- ${recentPrompts.slice(0, 10).join('\n- ')}`
          : '';

      const prompt = `Crea 1 ejercicio corto de comprensión auditiva en inglés para nivel ${level}.
Elige un escenario realista acorde al enfoque elegido: por ejemplo, una nota de voz de un amigo, un resumen breve de daily standup, alguien explicando un problema técnico, un compañero coordinando una entrega o un mensaje de voz sobre un cambio de planes.

Requisitos obligatorios:
- id: identificador único breve (ej. "listen-1").
- titleEs: título breve y atractivo en español (ej. "Actualización rápida antes del despliegue").
- contextLabelEs: etiqueta corta de contexto (ej. "Nota de voz", "Daily standup", "Reporte técnico", "Mensaje de un amigo").
- speakerRoleEs: quién habla (ej. "Compañero de backend", "Amiga cercana", "Líder de equipo").
- transcriptEn: monólogo hablado natural en INGLÉS de EXACTAMENTE 3 a 5 oraciones completas, calibrado al nivel ${level}.
- translationEs: traducción natural al español del audio completo.
- questions: EXACTAMENTE 3 preguntas breves de comprensión auditiva en español (idea principal, detalle específico e intención/próximo paso), cada una con:
  * id ("lq1", "lq2", "lq3")
  * questionEs (pregunta clara en español)
  * options (EXACTAMENTE 4 opciones breves y plausibles en español)
  * correctOption (debe coincidir EXACTAMENTE carácter por carácter con una de las 4 opciones)
  * explanationEs (1 frase clara en español explicando qué se escuchó en el audio y por qué esa es la respuesta correcta).
- keyExpressions: 3 expresiones útiles extraídas del propio audio (en: expresión en inglés, es: significado natural en español, example: frase corta de ejemplo en inglés).
${avoidBlock}`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          titleEs: { type: Type.STRING },
          contextLabelEs: { type: Type.STRING },
          speakerRoleEs: { type: Type.STRING },
          transcriptEn: { type: Type.STRING },
          translationEs: { type: Type.STRING },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                questionEs: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctOption: { type: Type.STRING },
                explanationEs: { type: Type.STRING },
              },
              required: ['id', 'questionEs', 'options', 'correctOption', 'explanationEs'],
            },
          },
          keyExpressions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                en: { type: Type.STRING },
                es: { type: Type.STRING },
                example: { type: Type.STRING },
              },
              required: ['en', 'es', 'example'],
            },
          },
        },
        required: [
          'id',
          'titleEs',
          'contextLabelEs',
          'speakerRoleEs',
          'transcriptEn',
          'translationEs',
          'questions',
          'keyExpressions',
        ],
      };

      const { data, modelUsed } = await generateStructured<Record<string, unknown>>({
        model: MODEL_LITE,
        contents: prompt,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({
        ...data,
        questions: Array.isArray(data.questions) ? data.questions : [],
        keyExpressions: Array.isArray(data.keyExpressions) ? data.keyExpressions : [],
        modelUsed,
      });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  return app;
}

export const apiApp = createApiApp();
export default apiApp;
