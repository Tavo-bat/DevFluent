import type { Express, Request, Response } from 'express';
import {
  generateStructured,
  handleApiError,
  MODEL_FLASH,
  MODEL_LITE,
} from '../ai/geminiClient.ts';
import {
  buildReadingSystemInstruction,
  buildReadingUserPrompt,
  normalizeReadingContext,
  READING_RESPONSE_SCHEMA,
} from '../prompts/readingPrompts.ts';

type ValidLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
const VALID_LEVELS = new Set<ValidLevel>(['A1', 'A2', 'B1', 'B2', 'C1']);

interface RawReadingPayload {
  titleEs?: string;
  formatLabelEs?: string;
  authorOrSourceEs?: string;
  bodyEn?: string;
  translationEs?: string;
  questions?: Array<{
    id?: string;
    questionEs?: string;
    options?: string[];
    correctOption?: string;
    explanationEs?: string;
  }>;
  keyExpressions?: Array<{
    en?: string;
    es?: string;
    noteEs?: string;
  }>;
}

export function registerReadingRoutes(app: Express) {
  app.post(['/api/reading', '/reading'], async (req: Request, res: Response) => {
    try {
      const rawLevel =
        typeof req.body?.level === 'string' ? req.body.level.toUpperCase().trim() : 'B1';
      const level: ValidLevel = VALID_LEVELS.has(rawLevel as ValidLevel)
        ? (rawLevel as ValidLevel)
        : 'B1';
      const contextMode = normalizeReadingContext(req.body?.contextMode);
      const excludeTitles = Array.isArray(req.body?.excludeTitles)
        ? req.body.excludeTitles
            .filter((t: unknown): t is string => typeof t === 'string' && t.trim().length > 0)
            .slice(0, 16)
        : [];

      const result = await generateStructured<RawReadingPayload>({
        model: MODEL_LITE,
        fallbackModel: MODEL_FLASH,
        systemInstruction: buildReadingSystemInstruction(level, contextMode),
        contents: buildReadingUserPrompt(level, contextMode, excludeTitles),
        responseSchema: READING_RESPONSE_SCHEMA,
      });

      const raw = result.data || {};
      const bodyEn = (raw.bodyEn || '').trim();
      if (!bodyEn) {
        return res.status(503).json({
          ok: false,
          errorCode: 503,
          error:
            'El servicio de IA está saturado por alta demanda en este momento (503). Intenta de nuevo en unos segundos.',
        });
      }

      const questions = Array.isArray(raw.questions)
        ? raw.questions
            .map((q, idx) => {
              const options = Array.isArray(q?.options)
                ? q.options.map((o) => String(o || '').trim()).filter(Boolean).slice(0, 4)
                : [];
              const rawCorrect = (q?.correctOption || '').trim();
              const matchedCorrect =
                options.find((opt) => opt.toLowerCase() === rawCorrect.toLowerCase()) ||
                options[0] ||
                rawCorrect;

              return {
                id: (q?.id || `q-${idx + 1}`).trim(),
                questionEs: (q?.questionEs || '').trim(),
                options,
                correctOption: matchedCorrect,
                explanationEs: (q?.explanationEs || '').trim(),
              };
            })
            .filter((q) => q.questionEs.length > 0 && q.options.length >= 2)
            .slice(0, 3)
        : [];

      const keyExpressions = Array.isArray(raw.keyExpressions)
        ? raw.keyExpressions
            .map((expr) => ({
              en: (expr?.en || '').trim(),
              es: (expr?.es || '').trim(),
              noteEs: (expr?.noteEs || '').trim(),
            }))
            .filter((expr) => expr.en.length > 0 && expr.es.length > 0)
            .slice(0, 6)
        : [];

      return res.json({
        id: `ai-read-${level.toLowerCase()}-${Date.now()}`,
        level,
        context: contextMode,
        formatLabelEs: (raw.formatLabelEs || 'Lectura aplicada').trim(),
        titleEs: (raw.titleEs || `Lectura nivel ${level}`).trim(),
        authorOrSourceEs: (raw.authorOrSourceEs || 'Texto generado con IA').trim(),
        bodyEn,
        translationEs: (raw.translationEs || '').trim(),
        questions,
        keyExpressions,
        isAiGenerated: true,
        modelUsed: result.modelUsed,
      });
    } catch (err) {
      return handleApiError(res, err);
    }
  });
}
