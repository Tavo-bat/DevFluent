import React, { useEffect, useState } from 'react';
import { BookmarkPlus, Check, Loader2, RefreshCw, Send, Volume2 } from 'lucide-react';
import { aiApi } from '../../services/api';
import { speakEnglish } from '../../services/speech';
import type {
  AccentPreference,
  CEFRLevel,
  ContextMode,
  ErrorCategory,
  SpeechSpeed,
  WritingEvaluation,
  WritingPrompt,
} from '../../types';

interface WritingLabProps {
  level: CEFRLevel;
  contextMode: ContextMode;
  accent: AccentPreference;
  speechSpeed: SpeechSpeed;
  recentPrompts: string[];
  onLogErrors: (
    entries: Array<{
      category: ErrorCategory;
      original: string;
      correction: string;
      explanationEs: string;
      sourceModule: string;
    }>
  ) => void;
  onAddFlashcard: (card: { front: string; back: string; example: string; contextTag: string }) => void;
  onSessionComplete: (prompts: string[]) => void;
}

const CAT_ES: Record<string, string> = {
  grammar: 'Gramática',
  vocabulary: 'Vocabulario',
  prepositions: 'Preposiciones',
};

const writingPromptCache = new Map<string, WritingPrompt>();

export const WritingLab: React.FC<WritingLabProps> = ({
  level,
  contextMode,
  accent,
  speechSpeed,
  recentPrompts,
  onLogErrors,
  onAddFlashcard,
  onSessionComplete,
}) => {
  const [prompt, setPrompt] = useState<WritingPrompt | null>(null);
  const [loadingPrompt, setLoadingPrompt] = useState(true);
  const [userText, setUserText] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<WritingEvaluation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showChunks, setShowChunks] = useState(false);
  const [savedCards, setSavedCards] = useState<Record<number, boolean>>({});

  const cacheKey = `${level}:${contextMode}`;

  const loadPrompt = async (forceRefresh = true) => {
    const cached = writingPromptCache.get(cacheKey);
    if (!forceRefresh && cached && cached.titleEs?.trim() && cached.scenarioEs?.trim()) {
      setPrompt(cached);
      setLoadingPrompt(false);
      setError(null);
      return;
    }
    setLoadingPrompt(true);
    setError(null);
    setEvaluation(null);
    setUserText('');
    setSavedCards({});
    try {
      const data = await aiApi.generateWritingPrompt({ level, contextMode, recentPrompts });
      if (!data?.titleEs?.trim() || !data?.scenarioEs?.trim()) {
        writingPromptCache.delete(cacheKey);
        setPrompt(null);
        setError(
          'El servicio de IA está saturado por alta demanda en este momento (503). Puedes intentar de nuevo en unos minutos o continuar más tarde.'
        );
        return;
      }
      writingPromptCache.set(cacheKey, data);
      setPrompt(data);
    } catch (err) {
      writingPromptCache.delete(cacheKey);
      setPrompt(null);
      setError(err instanceof Error ? err.message : 'No se pudo generar el reto de escritura.');
    } finally {
      setLoadingPrompt(false);
    }
  };

  useEffect(() => {
    loadPrompt(false);
  }, [level, contextMode]);

  const wordCount = userText.trim() ? userText.trim().split(/\s+/).length : 0;

  const handleEvaluate = async () => {
    if (!prompt || !userText.trim()) return;
    setEvaluating(true);
    setError(null);
    try {
      const result = await aiApi.evaluateWriting({
        userText,
        scenarioEs: prompt.scenarioEs,
        level,
        contextMode,
      });
      if (
        !result ||
        typeof result.score !== 'number' ||
        !result.correctedVersion?.trim() ||
        !result.overallFeedbackEs?.trim()
      ) {
        throw new Error(
          'El servicio de IA está saturado por alta demanda en este momento (503). Puedes intentar de nuevo en unos minutos o continuar más tarde.'
        );
      }
      const safeResult: WritingEvaluation = {
        score: result.score,
        correctedVersion: result.correctedVersion,
        nativeAlternative: typeof result.nativeAlternative === 'string' ? result.nativeAlternative : '',
        overallFeedbackEs: result.overallFeedbackEs,
        errors: Array.isArray(result.errors) ? result.errors : [],
        suggestedFlashcards: Array.isArray(result.suggestedFlashcards) ? result.suggestedFlashcards : [],
      };
      setEvaluation(safeResult);
      onSessionComplete([prompt.titleEs]);

      if (safeResult.errors.length > 0) {
        onLogErrors(
          safeResult.errors.map((e) => ({
            category: (e.category as ErrorCategory) || 'grammar',
            original: e.original,
            correction: e.correction,
            explanationEs: e.explanationEs,
            sourceModule: `Escritura: ${prompt.channelLabel}`,
          }))
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo evaluar tu texto.');
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 md:pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="hidden md:block">
          <h2 className="text-base font-semibold font-display text-slate-900 dark:text-white">
            Escritura y redacción
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Practica mensajes reales y recibe correcciones claras para sonar más natural.
          </p>
        </div>
        <span className="md:hidden text-xs text-slate-500 dark:text-slate-400">
          Redacción práctica
        </span>
        <button
          type="button"
          disabled={loadingPrompt}
          onClick={() => loadPrompt(true)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[38px] md:min-h-[40px] whitespace-nowrap"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loadingPrompt ? 'animate-spin' : ''}`} />
          <span>Otro reto</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300 space-y-3">
          <p className="leading-relaxed">{error}</p>
          {!prompt && (
            <button
              type="button"
              onClick={() => loadPrompt(true)}
              className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-500 min-h-[36px]"
            >
              Reintentar
            </button>
          )}
        </div>
      )}

      {loadingPrompt && (
        <div className="py-16 flex flex-col items-center gap-3">
          <Loader2 className="w-7 h-7 animate-spin text-sky-500" />
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Preparando tu práctica...
          </p>
        </div>
      )}

      {!loadingPrompt && prompt && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium text-sky-600 dark:text-sky-400">{prompt.channelLabel}</span>
              <span aria-hidden="true">·</span>
              <span>Nivel {level}</span>
              <span aria-hidden="true">·</span>
              <span>Extensión sugerida: {prompt.suggestedWordRange}</span>
            </div>

            <h3 className="text-lg font-bold font-display text-slate-900 dark:text-white">
              {prompt.titleEs}
            </h3>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {prompt.scenarioEs}
            </p>

            {/* Optional Vocabulary Hints */}
            {Array.isArray(prompt.usefulChunks) && prompt.usefulChunks.length > 0 && (
              <div>
                <button
                  type="button"
                  onClick={() => setShowChunks((v) => !v)}
                  className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline min-h-[32px]"
                >
                  {showChunks ? 'Ocultar expresiones útiles' : 'Ver expresiones útiles (opcional)'}
                </button>
                {showChunks && (
                  <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {prompt.usefulChunks.map((chunk, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                      >
                        <p className="text-xs font-semibold text-slate-900 dark:text-white">
                          {chunk.en}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{chunk.es}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2 pt-2">
              <textarea
                rows={5}
                value={userText}
                onChange={(e) => setUserText(e.target.value)}
                placeholder="Redacta tu mensaje en inglés aquí..."
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 leading-relaxed focus:outline-none focus:border-sky-500"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {wordCount} {wordCount === 1 ? 'palabra' : 'palabras'}
                </span>
                <button
                  type="button"
                  disabled={evaluating || wordCount < 3}
                  onClick={handleEvaluate}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[44px] disabled:opacity-50"
                >
                  {evaluating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Revisando tu texto...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Revisar texto</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {evaluation && (
            <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-6 space-y-6">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold font-display text-slate-900 dark:text-white">
                    Evaluación y reescritura natural
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {evaluation.overallFeedbackEs}
                  </p>
                </div>
                <span className="text-2xl font-bold font-mono tabular-nums text-sky-600 dark:text-sky-400 shrink-0">
                  {evaluation.score}/100
                </span>
              </div>

              {/* Side-by-side Original vs Corrected */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Tu versión original
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {userText}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-900/70 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      Versión natural corregida
                    </p>
                    <button
                      type="button"
                      onClick={() => speakEnglish(evaluation.correctedVersion, accent, speechSpeed)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Escuchar
                    </button>
                  </div>
                  <p className="text-sm text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-wrap">
                    {evaluation.correctedVersion}
                  </p>
                </div>
              </div>

              {/* Native Alternative */}
              <div className="p-4 rounded-xl bg-sky-50/60 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900/70 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                    Alternativa más nativa
                  </p>
                  <button
                    type="button"
                    onClick={() => speakEnglish(evaluation.nativeAlternative, accent, speechSpeed)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Escuchar
                  </button>
                </div>
                <p className="text-sm font-medium text-slate-900 dark:text-white leading-relaxed">
                  {evaluation.nativeAlternative}
                </p>
              </div>

              {/* Detailed Errors */}
              {Array.isArray(evaluation.errors) && evaluation.errors.length > 0 && (
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Detalle de correcciones
                  </p>
                  <div className="space-y-2.5">
                    {evaluation.errors.map((errItem, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5 text-sm"
                      >
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-amber-600 dark:text-amber-400">
                            {CAT_ES[errItem.category] || 'Gramática'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="line-through text-rose-600 dark:text-rose-400">
                            {errItem.original}
                          </span>
                          <span>→</span>
                          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                            {errItem.correction}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {errItem.explanationEs}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggested Flashcards */}
              {Array.isArray(evaluation.suggestedFlashcards) && evaluation.suggestedFlashcards.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Frases útiles para repasar
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {evaluation.suggestedFlashcards.map((fc, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">
                            {fc.front}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {fc.back}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-300 italic mt-2">
                            “{fc.example}”
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={savedCards[idx]}
                          onClick={() => {
                            onAddFlashcard({
                              front: fc.front,
                              back: fc.back,
                              example: fc.example,
                              contextTag: prompt.channelLabel,
                            });
                            setSavedCards((prev) => ({ ...prev, [idx]: true }));
                          }}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40 disabled:text-emerald-600 min-h-[38px]"
                        >
                          {savedCards[idx] ? (
                            <>
                              <Check className="w-3.5 h-3.5" /> Guardada
                            </>
                          ) : (
                            <>
                              <BookmarkPlus className="w-3.5 h-3.5" /> Guardar para repasar
                            </>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
