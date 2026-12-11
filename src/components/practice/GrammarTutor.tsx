import React, { useEffect, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  CheckCircle2,
  Loader2,
  RefreshCw,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { aiApi } from '../../services/api';
import type {
  CEFRLevel,
  ContextMode,
  ErrorCategory,
  QuizGradeResult,
  QuizQuestion,
} from '../../types';

interface GrammarTutorProps {
  level: CEFRLevel;
  contextMode: ContextMode;
  recentPrompts: string[];
  selectedTopic?: {
    id: string;
    level: CEFRLevel;
    title: string;
    quickRuleEs: string;
  } | null;
  onClearSelectedTopic?: () => void;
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

const TYPE_LABELS: Record<QuizQuestion['type'], string> = {
  fill_blank: 'Completar espacio',
  error_correction: 'Corregir error',
  translation: 'Traducir al inglés',
  word_order: 'Ordenar la oración',
};

const grammarQuizCache = new Map<string, QuizQuestion[]>();

export const GrammarTutor: React.FC<GrammarTutorProps> = ({
  level,
  contextMode,
  recentPrompts,
  selectedTopic,
  onClearSelectedTopic,
  onLogErrors,
  onAddFlashcard,
  onSessionComplete,
}) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [grading, setGrading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [wordOrders, setWordOrders] = useState<Record<string, number[]>>({});
  const [results, setResults] = useState<QuizGradeResult[] | null>(null);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  const effectiveLevel = selectedTopic?.level || level;
  const cacheKey = `${effectiveLevel}:${contextMode}:${selectedTopic?.id || 'general'}`;

  const loadQuiz = async (forceRefresh = true) => {
    if (!forceRefresh && grammarQuizCache.has(cacheKey)) {
      setQuestions(grammarQuizCache.get(cacheKey)!);
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    setResults(null);
    setAnswers({});
    setWordOrders({});
    setSavedIds({});
    try {
      const data = await aiApi.generateQuiz({
        level: effectiveLevel,
        contextMode,
        topicTitle: selectedTopic?.title,
        topicRule: selectedTopic?.quickRuleEs,
        recentPrompts,
        count: 5,
      });
      const list = data.questions || [];
      if (list.length > 0) {
        grammarQuizCache.set(cacheKey, list);
      }
      setQuestions(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo generar el quiz.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuiz(false);
  }, [effectiveLevel, contextMode, selectedTopic?.id]);

  const handleGrade = async () => {
    setGrading(true);
    setError(null);
    try {
      const items = questions.map((q) => {
        let userAnswer = answers[q.id]?.trim() || '';
        if (q.type === 'word_order') {
          userAnswer = (wordOrders[q.id] || []).map((idx) => q.scrambledWords[idx]).join(' ').trim();
        }
        return {
          id: q.id,
          type: q.type,
          promptText: q.promptText,
          expectedAnswer: q.expectedAnswer,
          userAnswer: userAnswer || '(sin respuesta)',
          errorCategory: q.errorCategory,
        };
      });

      const res = await aiApi.gradeQuiz({ level: effectiveLevel, items });
      setResults(res.results);
      onSessionComplete(questions.map((q) => q.promptText));

      const wrong = res.results
        .filter((r) => !r.isCorrect)
        .map((r) => {
          const item = items.find((i) => i.id === r.id);
          return {
            category: r.errorCategory as ErrorCategory,
            original: item?.userAnswer || '',
            correction: r.correctedSentence,
            explanationEs: r.explanationEs,
            sourceModule: selectedTopic ? `Gramática · ${selectedTopic.title}` : 'Gramática',
          };
        });
      onLogErrors(wrong);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al calificar respuestas.');
    } finally {
      setGrading(false);
    }
  };

  const correctCount = results ? results.filter((r) => r.isCorrect).length : 0;

  return (
    <div className="space-y-4 md:space-y-6">
      {selectedTopic && (
        <div className="rounded-xl bg-sky-50/80 dark:bg-sky-950/35 border border-sky-200 dark:border-sky-800/80 px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wide text-sky-700 dark:text-sky-300">
              Tema de Ruta · Nivel {selectedTopic.level}
            </p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
              {selectedTopic.title}
            </p>
          </div>
          {onClearSelectedTopic && (
            <button
              type="button"
              onClick={onClearSelectedTopic}
              className="px-3 py-1.5 rounded-lg border border-sky-300 dark:border-sky-700 text-xs font-semibold text-sky-800 dark:text-sky-200 hover:bg-sky-100 dark:hover:bg-sky-900/50 min-h-[34px] whitespace-nowrap"
            >
              Práctica general
            </button>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 md:pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="hidden md:block">
          <h2 className="text-base font-semibold font-display text-slate-900 dark:text-white">
            Ejercicios de gramática
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Completa frases, corrige errores, traduce expresiones reales y ordena oraciones.
          </p>
        </div>
        <span className="md:hidden text-xs text-slate-500 dark:text-slate-400">
          5 ejercicios prácticos
        </span>
        <button
          type="button"
          disabled={loading}
          onClick={() => loadQuiz(true)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[38px] md:min-h-[40px] whitespace-nowrap"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Nueva práctica</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300 space-y-3">
          <p className="leading-relaxed">{error}</p>
          {questions.length === 0 && (
            <button
              type="button"
              onClick={() => loadQuiz(true)}
              className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-500 min-h-[36px]"
            >
              Reintentar
            </button>
          )}
        </div>
      )}

      {loading && (
        <div className="py-16 flex flex-col items-center gap-3">
          <Loader2 className="w-7 h-7 animate-spin text-sky-500" />
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Preparando tu práctica...
          </p>
        </div>
      )}

      {!loading && results && (
        <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              Resultado: {correctCount} de {results.length} correctas (
              {Math.round((correctCount / Math.max(1, results.length)) * 100)}%)
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Tus errores se guardaron automáticamente en la sección de Repaso.
            </p>
          </div>
          <button
            type="button"
            onClick={() => loadQuiz(true)}
            className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold min-h-[40px] whitespace-nowrap"
          >
            Siguiente práctica
          </button>
        </div>
      )}

      {!loading && questions.length > 0 && (
        <div className="space-y-4">
          {questions.map((q, idx) => {
            const res = results?.find((r) => r.id === q.id);
            const currentOrder = wordOrders[q.id] || [];

            return (
              <div
                key={q.id}
                className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono font-semibold text-sky-600 dark:text-sky-400">
                    0{idx + 1}. {TYPE_LABELS[q.type] || q.type}
                  </span>
                  <span>Nivel {level}</span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300">{q.instructionEs}</p>

                {q.type !== 'word_order' && (
                  <p className="text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
                    {q.promptText}
                  </p>
                )}

                {q.hintEs && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">Pista: {q.hintEs}</p>
                )}

                {q.type === 'word_order' ? (
                  <div className="space-y-2.5">
                    <div className="min-h-[52px] p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex flex-wrap gap-2">
                      {currentOrder.length === 0 ? (
                        <span className="text-xs text-slate-400">
                          Selecciona las palabras en orden para armar la oración...
                        </span>
                      ) : (
                        currentOrder.map((wIdx, pos) => (
                          <button
                            key={`${wIdx}-${pos}`}
                            type="button"
                            disabled={Boolean(results)}
                            onClick={() =>
                              setWordOrders((prev) => ({
                                ...prev,
                                [q.id]: (prev[q.id] || []).filter((_, i) => i !== pos),
                              }))
                            }
                            className="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-medium min-h-[34px]"
                          >
                            {q.scrambledWords[wIdx]}
                          </button>
                        ))
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {q.scrambledWords.map((word, wIdx) => (
                        <button
                          key={wIdx}
                          type="button"
                          disabled={Boolean(results) || currentOrder.includes(wIdx)}
                          onClick={() =>
                            setWordOrders((prev) => ({
                              ...prev,
                              [q.id]: [...(prev[q.id] || []), wIdx],
                            }))
                          }
                          className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 disabled:opacity-30 min-h-[36px]"
                        >
                          {word}
                        </button>
                      ))}
                      {!results && currentOrder.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setWordOrders((prev) => ({ ...prev, [q.id]: [] }))}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Limpiar
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <input
                    type="text"
                    disabled={Boolean(results)}
                    value={answers[q.id] || ''}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder="Escribe tu respuesta en inglés..."
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                  />
                )}

                {res && (
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2">
                        {res.isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                        )}
                        <div className="space-y-1">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">
                            {res.correctedSentence}
                          </p>
                          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                            {res.explanationEs}
                          </p>
                          {res.nativeAlternative && (
                            <p className="text-sky-700 dark:text-sky-400">
                              Alternativa nativa: “{res.nativeAlternative}”
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={savedIds[q.id]}
                        onClick={() => {
                          onAddFlashcard({
                            front: res.correctedSentence,
                            back: res.explanationEs.slice(0, 120),
                            example: res.nativeAlternative || res.correctedSentence,
                            contextTag: 'Gramática',
                          });
                          setSavedIds((prev) => ({ ...prev, [q.id]: true }));
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-sky-700 dark:text-sky-400 shrink-0 min-h-[34px] disabled:text-emerald-600"
                      >
                        {savedIds[q.id] ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Guardada
                          </>
                        ) : (
                          <>
                            <BookmarkPlus className="w-3.5 h-3.5" /> Repasar
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {!results && (
            <div className="flex justify-end pt-2">
              <button
                type="button"
                disabled={grading}
                onClick={handleGrade}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[46px] disabled:opacity-60"
              >
                {grading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Revisar respuestas</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
