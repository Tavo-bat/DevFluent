import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Loader2, Sparkles, X, XCircle } from 'lucide-react';
import { aiApi } from '../services/api';
import type {
  CEFRLevel,
  ContextMode,
  PlacementEvaluation,
  PlacementQuestion,
} from '../types';

interface PlacementTestModalProps {
  contextMode: ContextMode;
  onClose: () => void;
  onApplyLevel: (level: CEFRLevel, summaryEs: string) => void;
}

const LEVELS_ORDER: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

export const PlacementTestModal: React.FC<PlacementTestModalProps> = ({
  contextMode,
  onClose,
  onApplyLevel,
}) => {
  const [loading, setLoading] = useState(true);
  const [grading, setGrading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<PlacementQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [skippedIds, setSkippedIds] = useState<Record<string, boolean>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [evaluation, setEvaluation] = useState<PlacementEvaluation | null>(null);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'incorrect'>('incorrect');

  const loadQuestions = async () => {
    setLoading(true);
    setError(null);
    setEvaluation(null);
    setCurrentIndex(0);
    setAnswers({});
    setSkippedIds({});
    try {
      const res = await aiApi.generatePlacement(contextMode);
      const list = Array.isArray(res?.questions) ? res.questions : [];
      if (list.length === 0) {
        setQuestions([]);
        setError(
          'No se pudieron cargar las preguntas del test en este momento. Intenta de nuevo en unos segundos.'
        );
        return;
      }
      setQuestions(list);
    } catch (err) {
      const msg = err instanceof Error ? err.message.trim() : '';
      setError(msg || 'No se pudo generar el test de nivel. Intenta de nuevo en unos segundos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuestions();
  }, []);

  const handleSelectAnswer = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    setSkippedIds((prev) => {
      if (!prev[questionId]) return prev;
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
  };

  const handleSkipQuestion = (questionId: string) => {
    setAnswers((prev) => {
      if (!(questionId in prev)) return prev;
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
    setSkippedIds((prev) => ({ ...prev, [questionId]: true }));
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => Math.min(questions.length - 1, i + 1));
    }
  };

  const handleEvaluate = async () => {
    setGrading(true);
    setError(null);
    try {
      const submissions = questions.map((q) => ({
        targetLevel: q.targetLevel,
        type: q.type,
        promptText: q.promptText,
        expectedAnswer: q.expectedAnswer,
        userAnswer: skippedIds[q.id]
          ? '(omitida - no estoy seguro)'
          : answers[q.id]?.trim() || '(sin respuesta)',
      }));
      const result = await aiApi.evaluatePlacement(contextMode, submissions);
      setEvaluation({
        ...result,
        strengthsEs: Array.isArray(result?.strengthsEs) ? result.strengthsEs : [],
        focusAreasEs: Array.isArray(result?.focusAreasEs) ? result.focusAreasEs : [],
        itemResults: Array.isArray(result?.itemResults) ? result.itemResults : [],
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message.trim() : '';
      setError(msg || 'No se pudo evaluar el test. Intenta de nuevo en unos segundos.');
    } finally {
      setGrading(false);
    }
  };

  const currentQ = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;
  const answeredCount = useMemo(
    () => questions.filter((q) => Boolean(answers[q.id]?.trim())).length,
    [questions, answers]
  );
  const skippedCount = useMemo(
    () => questions.filter((q) => Boolean(skippedIds[q.id])).length,
    [questions, skippedIds]
  );

  const levelBreakdown = useMemo(() => {
    if (!evaluation) return [];
    const items = Array.isArray(evaluation.itemResults) ? evaluation.itemResults : [];
    return LEVELS_ORDER.map((lvl) => {
      const indices = questions
        .map((q, idx) => (q.targetLevel === lvl ? idx : -1))
        .filter((idx) => idx >= 0);
      const total = indices.length;
      const correct = indices.filter((idx) => items[idx]?.isCorrect).length;
      return { level: lvl, correct, total };
    }).filter((row) => row.total > 0);
  }, [evaluation, questions]);

  const filteredItems = useMemo(() => {
    if (!evaluation) return [];
    const items = Array.isArray(evaluation.itemResults) ? evaluation.itemResults : [];
    return items
      .map((item, idx) => ({ item, idx, question: questions[idx] }))
      .filter(({ item }) => (reviewFilter === 'incorrect' ? !item.isCorrect : true));
  }, [evaluation, questions, reviewFilter]);

  const isMultipleChoice =
    currentQ?.type === 'multiple_choice' && Array.isArray(currentQ.options) && currentQ.options.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 shadow-2xl my-auto overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
              Test de Nivel Inicial (A1 – C1)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Evaluación progresiva MCER · {questions.length || 25} preguntas (5 por nivel)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar test"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[80vh] overflow-y-auto space-y-5">
          {loading && (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="w-7 h-7 animate-spin text-sky-500" />
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Preparando tus 25 preguntas de nivelación...
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Esto toma solo unos segundos.
              </p>
            </div>
          )}

          {!loading && error && (
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300 space-y-3">
              <p className="leading-relaxed">{error}</p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={questions.length > 0 ? handleEvaluate : loadQuestions}
                  className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-500 min-h-[36px]"
                >
                  Reintentar
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-200 text-xs font-medium hover:bg-rose-100/60 dark:hover:bg-rose-900/40 min-h-[36px]"
                >
                  Cerrar
                </button>
              </div>
            </div>
          )}

          {!loading && !error && !evaluation && !currentQ && (
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-sm text-amber-800 dark:text-amber-200 space-y-3">
              <p className="leading-relaxed">
                No se pudieron cargar las preguntas del test en este momento.
              </p>
              <button
                type="button"
                onClick={loadQuestions}
                className="px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-semibold hover:bg-sky-500 min-h-[36px]"
              >
                Reintentar
              </button>
            </div>
          )}

          {!loading && !evaluation && currentQ && (
            <div className="space-y-5">
              {/* Top Progress Meta */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono tabular-nums">
                  Pregunta {currentIndex + 1} de {questions.length}
                </span>
                <div className="flex items-center gap-3 font-mono tabular-nums">
                  <span>
                    Respondidas: {answeredCount}/{questions.length}
                    {skippedCount > 0 ? ` · Saltadas: ${skippedCount}` : ''}
                  </span>
                  <span className="text-sky-600 dark:text-sky-400 font-semibold">
                    Nivel {currentQ.targetLevel}
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-sky-500 transition-all duration-300"
                  style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                />
              </div>

              {/* Question Prompt (sin pistas para evaluar conocimiento real) */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {currentQ.skillTagEs && (
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {currentQ.skillTagEs}
                    </span>
                  )}
                  {currentQ.skillTagEs && <span className="text-slate-400">·</span>}
                  <span className="font-medium text-sky-700 dark:text-sky-400">
                    {currentQ.instructionEs}
                  </span>
                </div>
                <p className="text-lg font-semibold text-slate-900 dark:text-white leading-relaxed">
                  {currentQ.promptText}
                </p>
              </div>

              {/* Answer Input: Multiple Choice OR Written Recall */}
              {isMultipleChoice ? (
                <div className="grid grid-cols-1 gap-2.5">
                  {currentQ.options!.map((option, optIdx) => {
                    const selected = answers[currentQ.id] === option;
                    const letter = String.fromCharCode(65 + optIdx);
                    return (
                      <button
                        key={`${currentQ.id}-opt-${optIdx}`}
                        type="button"
                        onClick={() => handleSelectAnswer(currentQ.id, option)}
                        className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm transition-all flex items-center gap-3 min-h-[48px] ${
                          selected
                            ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-500 text-sky-900 dark:text-sky-100 font-semibold'
                            : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-lg text-xs font-mono font-bold inline-flex items-center justify-center shrink-0 ${
                            selected
                              ? 'bg-sky-600 text-white'
                              : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {letter}
                        </span>
                        <span>{option}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <textarea
                  rows={3}
                  value={answers[currentQ.id] || ''}
                  onChange={(e) => handleSelectAnswer(currentQ.id, e.target.value)}
                  placeholder="Escribe tu respuesta en inglés..."
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
                />
              )}

              {/* Discreet skip option to avoid random guessing */}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleSkipQuestion(currentQ.id)}
                  className={`text-xs font-medium transition-colors min-h-[34px] px-2.5 py-1.5 rounded-lg ${
                    skippedIds[currentQ.id]
                      ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/70'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  {skippedIds[currentQ.id]
                    ? 'Marcada como "No estoy seguro"'
                    : 'No estoy seguro / Saltar'}
                </button>
                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                  Saltar evita adivinar al azar y mejora la precisión del diagnóstico
                </span>
              </div>

              {/* Compact Level Step Dots */}
              <div className="flex flex-wrap gap-1 pt-1" aria-label="Navegar entre preguntas">
                {questions.map((q, idx) => {
                  const isAnswered = Boolean(answers[q.id]?.trim());
                  const isSkipped = Boolean(skippedIds[q.id]);
                  const isCurrent = idx === currentIndex;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      title={`Pregunta ${idx + 1} (${q.targetLevel})`}
                      className={`w-6 h-6 rounded-md text-[11px] font-mono tabular-nums transition-colors ${
                        isCurrent
                          ? 'bg-sky-600 text-white font-bold'
                          : isAnswered
                            ? 'bg-sky-100 dark:bg-sky-950/80 text-sky-700 dark:text-sky-300 border border-sky-300/60 dark:border-sky-800'
                            : isSkipped
                              ? 'bg-amber-100/80 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-300/60 dark:border-amber-800/80'
                              : 'bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 disabled:opacity-40 min-h-[44px]"
                >
                  Anterior
                </button>

                {!isLast ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                    className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[44px]"
                  >
                    Siguiente
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={grading}
                    onClick={handleEvaluate}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[44px] disabled:opacity-60"
                  >
                    {grading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Evaluando nivel...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Obtener diagnóstico</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}

          {evaluation && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-sky-50/70 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/80">
                <div className="flex items-baseline justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
                      Nivel recomendado según tu resultado
                    </p>
                    <p className="mt-1 text-3xl font-bold font-mono text-slate-900 dark:text-white">
                      Nivel {evaluation.recommendedLevel}
                    </p>
                  </div>
                  <span className="text-lg font-mono font-semibold tabular-nums text-sky-700 dark:text-sky-300">
                    {evaluation.scorePercent}%
                  </span>
                </div>
                <p className="mt-3 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {evaluation.summaryEs}
                </p>

                {levelBreakdown.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-sky-200/70 dark:border-sky-800/70 grid grid-cols-5 gap-2">
                    {levelBreakdown.map((row) => (
                      <div
                        key={row.level}
                        className="rounded-xl bg-white/80 dark:bg-slate-900/70 border border-sky-200/60 dark:border-slate-800 p-2 text-center"
                      >
                        <span className="block text-xs font-mono font-bold text-slate-700 dark:text-slate-200">
                          {row.level}
                        </span>
                        <span className="block text-xs font-mono tabular-nums text-sky-700 dark:text-sky-400 mt-0.5">
                          {row.correct}/{row.total}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    Fortalezas detectadas
                  </p>
                  <ul className="mt-2 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                    {evaluation.strengthsEs.map((s, idx) => (
                      <li key={idx}>• {s}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                    Prioridades a reforzar
                  </p>
                  <ul className="mt-2 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                    {evaluation.focusAreasEs.map((s, idx) => (
                      <li key={idx}>• {s}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Detalle de respuestas
                  </p>
                  <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs">
                    <button
                      type="button"
                      onClick={() => setReviewFilter('incorrect')}
                      className={`px-2.5 py-1 rounded-md font-medium ${
                        reviewFilter === 'incorrect'
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      Por mejorar
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewFilter('all')}
                      className={`px-2.5 py-1 rounded-md font-medium ${
                        reviewFilter === 'all'
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      Todas ({evaluation.itemResults.length})
                    </button>
                  </div>
                </div>

                {filteredItems.length === 0 ? (
                  <p className="text-sm text-emerald-600 dark:text-emerald-400 py-2">
                    ¡Respondiste todo correctamente!
                  </p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {filteredItems.map(({ item, idx, question }) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm space-y-1"
                      >
                        <div className="flex items-center gap-2">
                          {item.isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                          )}
                          <span className="text-xs font-mono text-slate-500 dark:text-slate-400 shrink-0">
                            #{idx + 1} ({question?.targetLevel || item.targetLevel || ''})
                          </span>
                          <span className="font-medium text-slate-900 dark:text-slate-100">
                            {item.betterAnswer}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 pl-6">
                          {item.feedbackEs}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onApplyLevel(evaluation.recommendedLevel, evaluation.summaryEs);
                    onClose();
                  }}
                  className="flex-1 py-3 px-5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[46px]"
                >
                  Establecer nivel {evaluation.recommendedLevel} en mi ruta
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="py-3 px-5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 min-h-[46px]"
                >
                  Cerrar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
