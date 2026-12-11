import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Loader2,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { CEFR_LEVELS, CURRICULUM_TOPICS } from '../data/curriculum';
import { aiApi } from '../services/api';
import { speakEnglish } from '../services/speech';
import type {
  AccentPreference,
  CEFRLevel,
  ContextMode,
  CurriculumTopic,
  ErrorCategory,
  QuizGradeResult,
  QuizQuestion,
  SpeechSpeed,
} from '../types';

interface RoadmapViewProps {
  currentLevel: CEFRLevel;
  placementCompleted: boolean;
  contextMode: ContextMode;
  accent: AccentPreference;
  speechSpeed: SpeechSpeed;
  masteredTopicIds: string[];
  topicScores: Record<string, number>;
  recentPrompts: string[];
  onStartPlacementTest: () => void;
  onPracticeTopic: (topic: CurriculumTopic) => void;
  onRecordTopicValidation: (topicId: string, scorePercent: number) => void;
  onLogErrors: (
    entries: Array<{
      category: ErrorCategory;
      original: string;
      correction: string;
      explanationEs: string;
      sourceModule: string;
    }>
  ) => void;
}

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  currentLevel,
  placementCompleted,
  contextMode,
  accent,
  speechSpeed,
  masteredTopicIds,
  topicScores,
  recentPrompts,
  onStartPlacementTest,
  onPracticeTopic,
  onRecordTopicValidation,
  onLogErrors,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<CEFRLevel>(
    placementCompleted ? currentLevel : 'A1'
  );
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [openFormulaIds, setOpenFormulaIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (placementCompleted) {
      setSelectedLevel(currentLevel);
    }
  }, [currentLevel, placementCompleted]);

  // Validation Modal State
  const [validatingTopic, setValidatingTopic] = useState<CurriculumTopic | null>(null);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [wordOrders, setWordOrders] = useState<Record<string, number[]>>({});
  const [grading, setGrading] = useState(false);
  const [results, setResults] = useState<QuizGradeResult[] | null>(null);

  const levelMeta = CEFR_LEVELS.find((l) => l.level === selectedLevel) || CEFR_LEVELS[0];
  const topics = CURRICULUM_TOPICS.filter((t) => t.level === selectedLevel);

  const launchValidation = async (topic: CurriculumTopic) => {
    setValidatingTopic(topic);
    setLoadingQuiz(true);
    setQuizError(null);
    setQuestions([]);
    setAnswers({});
    setWordOrders({});
    setResults(null);
    try {
      const data = await aiApi.generateQuiz({
        level: topic.level,
        contextMode,
        topicTitle: topic.title,
        topicRule: topic.quickRuleEs,
        recentPrompts,
        count: 5,
      });
      setQuestions(data.questions || []);
    } catch (err) {
      setQuizError(err instanceof Error ? err.message : 'Error generando prueba de validación.');
    } finally {
      setLoadingQuiz(false);
    }
  };

  const submitValidation = async () => {
    if (!validatingTopic) return;
    setGrading(true);
    setQuizError(null);
    try {
      const items = questions.map((q) => {
        let userAnswer = answers[q.id]?.trim() || '';
        if (q.type === 'word_order') {
          const order = wordOrders[q.id] || [];
          userAnswer = order.map((idx) => q.scrambledWords[idx]).join(' ').trim();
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

      const graded = await aiApi.gradeQuiz({ level: validatingTopic.level, items });
      setResults(graded.results);

      const correctCount = graded.results.filter((r) => r.isCorrect).length;
      const pct = Math.round((correctCount / Math.max(1, graded.results.length)) * 100);
      onRecordTopicValidation(validatingTopic.id, pct);

      const wrongEntries = graded.results
        .filter((r) => !r.isCorrect)
        .map((r) => {
          const originalItem = items.find((i) => i.id === r.id);
          return {
            category: r.errorCategory as ErrorCategory,
            original: originalItem?.userAnswer || '',
            correction: r.correctedSentence,
            explanationEs: r.explanationEs,
            sourceModule: `Ruta ${validatingTopic.level}: ${validatingTopic.title}`,
          };
        });
      onLogErrors(wrongEntries);
    } catch (err) {
      setQuizError(err instanceof Error ? err.message : 'Error al evaluar la validación.');
    } finally {
      setGrading(false);
    }
  };

  const scorePercent = results
    ? Math.round((results.filter((r) => r.isCorrect).length / Math.max(1, results.length)) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display tracking-tight text-slate-900 dark:text-white">
            Ruta Progresiva A1 – C1
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Avanza tema por tema y valida lo aprendido a tu ritmo.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartPlacementTest}
          className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 min-h-[44px] transition-colors ${
            placementCompleted
              ? 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              : 'bg-sky-600 hover:bg-sky-500 text-white'
          }`}
        >
          <Sparkles className={`w-4 h-4 ${placementCompleted ? 'text-sky-500' : 'text-white'}`} />
          <span>{placementCompleted ? 'Repetir test de nivel' : 'Test de Nivel Inicial'}</span>
        </button>
      </div>

      {/* Level Selector Tabs */}
      <div
        role="tablist"
        aria-label="Niveles MCER"
        className="grid grid-cols-5 gap-1.5 p-1.5 rounded-2xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
      >
        {CEFR_LEVELS.map(({ level }) => {
          const levelTopics = CURRICULUM_TOPICS.filter((t) => t.level === level);
          const done = levelTopics.filter((t) => masteredTopicIds.includes(t.id)).length;
          const active = selectedLevel === level;
          return (
            <button
              key={level}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => {
                setSelectedLevel(level);
                setExpandedId(null);
              }}
              className={`py-2.5 px-2 rounded-xl text-center transition-all min-h-[48px] focus-visible:outline-2 focus-visible:outline-sky-500 ${
                active
                  ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <span className="block text-sm font-bold font-mono">{level}</span>
              <span className="block text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {done}/{levelTopics.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Level Description */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-semibold font-display text-slate-900 dark:text-white">
            {levelMeta.titleEs}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">{levelMeta.subtitleEs}</p>
        </div>
        {placementCompleted && currentLevel === selectedLevel && (
          <span className="text-xs font-medium text-sky-600 dark:text-sky-400 whitespace-nowrap">
            Tu nivel actual
          </span>
        )}
      </div>

      {/* Topics Accordion List */}
      <div className="space-y-3">
        {topics.map((topic, index) => {
          const isMastered = masteredTopicIds.includes(topic.id);
          const bestScore = topicScores[topic.id];
          const isExpanded = expandedId === topic.id;

          return (
            <article
              key={topic.id}
              className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors"
            >
              <button
                type="button"
                onClick={() => setExpandedId(isExpanded ? null : topic.id)}
                className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors min-h-[68px]"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums">0{index + 1}.</span>
                    <span>{topic.moduleName}</span>
                    {topic.category.toLowerCase() !== topic.moduleName.toLowerCase() && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{topic.category}</span>
                      </>
                    )}
                    {isMastered && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Dominado {bestScore ? `(${bestScore}%)` : ''}
                        </span>
                      </>
                    )}
                    {!isMastered && bestScore !== undefined && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-amber-600 dark:text-amber-400">
                          Mejor intento: {bestScore}%
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {topic.title}
                  </h3>
                </div>
                <span className="text-slate-400 shrink-0">
                  {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </span>
              </button>

              {isExpanded && (
                <div className="px-5 pb-6 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-5">
                  {/* Regla Rápida + Fórmulas desplegables */}
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Regla rápida y frases clave
                    </h4>
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {topic.quickRuleEs}
                    </p>
                    <p className="text-sm text-sky-700 dark:text-sky-300 font-medium">
                      {topic.chunkTipEs}
                    </p>

                    <div className="pt-1">
                      <button
                        type="button"
                        aria-expanded={Boolean(openFormulaIds[topic.id])}
                        onClick={() =>
                          setOpenFormulaIds((prev) => ({
                            ...prev,
                            [topic.id]: !prev[topic.id],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-300 py-1.5 px-3 rounded-lg bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 transition-colors min-h-[36px]"
                      >
                        {openFormulaIds[topic.id] ? (
                          <ChevronUp className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>Ver fórmulas y error común</span>
                      </button>

                      {openFormulaIds[topic.id] && (
                        <div className="mt-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5">
                          <div className="space-y-1">
                            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                              Estructura clave
                            </p>
                            <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                              {topic.formulaEs}
                            </p>
                          </div>
                          <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                            <div className="space-y-0.5 min-w-0">
                              <p className="text-[11px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-400">
                                Error típico en español
                              </p>
                              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                                {topic.commonMistakeEs}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Dual Real-World Examples */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          Ejemplo Cotidiano Real
                        </span>
                        <button
                          type="button"
                          onClick={() => speakEnglish(topic.everydayExample.en, accent, speechSpeed)}
                          aria-label="Escuchar ejemplo cotidiano"
                          className="inline-flex items-center gap-1 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline min-h-[32px] px-1"
                        >
                          <Volume2 className="w-3.5 h-3.5" /> Escuchar
                        </button>
                      </div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        “{topic.everydayExample.en}”
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {topic.everydayExample.es}
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          Ejemplo Tech y Software
                        </span>
                        <button
                          type="button"
                          onClick={() => speakEnglish(topic.techExample.en, accent, speechSpeed)}
                          aria-label="Escuchar ejemplo técnico"
                          className="inline-flex items-center gap-1 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline min-h-[32px] px-1"
                        >
                          <Volume2 className="w-3.5 h-3.5" /> Escuchar
                        </button>
                      </div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        “{topic.techExample.en}”
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {topic.techExample.es}
                      </p>
                    </div>
                  </div>

                  {/* Curated Multi-Source External Resource Chips */}
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Recursos externos gratuitos verificados
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {topic.externalLinks.map((link) => {
                        const typeColor =
                          link.type === 'Ejercicios'
                            ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/80'
                            : link.type === 'Teoría + Ejercicios'
                              ? 'text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/50 border-teal-200 dark:border-teal-800/80'
                              : link.type === 'Contraste + Ejercicios'
                                ? 'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-800/80'
                                : link.type === 'Audio/Video'
                                  ? 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800/80'
                                  : 'text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/50 border-sky-200 dark:border-sky-800/80';

                        return (
                          <a
                            key={`${link.url}-${link.label}`}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-sky-400 dark:hover:border-sky-600 text-xs transition-colors min-h-[40px]"
                          >
                            <span
                              className={`px-1.5 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-wide shrink-0 ${typeColor}`}
                            >
                              {link.type}
                            </span>
                            <span className="font-medium text-slate-800 dark:text-slate-100">
                              <strong className="font-semibold">{link.source}</strong> · {link.label}
                            </span>
                            <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          </a>
                        );
                      })}
                    </div>
                  </div>

                  {/* Practice & Validate CTAs */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Validación breve de 5 preguntas · Apruebas con 80%
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onPracticeTopic(topic)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-semibold transition-colors min-h-[44px] whitespace-nowrap"
                      >
                        <BookCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                        <span>Practicar este tema</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => launchValidation(topic)}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold transition-colors min-h-[44px] whitespace-nowrap"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>
                          {isMastered ? 'Validar de nuevo' : 'Validar aprendizaje'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Topic Validation Modal */}
      {validatingTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 shadow-2xl my-auto overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-sky-600 dark:text-sky-400 font-medium">
                  Validación de tema · Nivel {validatingTopic.level}
                </p>
                <h3 className="text-base font-bold font-display text-slate-900 dark:text-white truncate">
                  {validatingTopic.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setValidatingTopic(null)}
                aria-label="Cerrar validación"
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 max-h-[78vh] overflow-y-auto space-y-5">
              {loadingQuiz && (
                <div className="py-12 flex flex-col items-center gap-3 text-center">
                  <Loader2 className="w-7 h-7 animate-spin text-sky-500" />
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Preparando tu práctica...
                  </p>
                </div>
              )}

              {quizError && (
                <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300 space-y-3">
                  <p>{quizError}</p>
                  <button
                    type="button"
                    onClick={() => launchValidation(validatingTopic)}
                    className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                  >
                    Reintentar
                  </button>
                </div>
              )}

              {!loadingQuiz && results && (
                <div
                  className={`p-5 rounded-xl border ${
                    scorePercent >= 80
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                      : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-base font-bold text-slate-900 dark:text-white">
                      {scorePercent >= 80
                        ? '¡Tema dominado!'
                        : 'Casi listo — refuerza los errores y vuelve a intentar'}
                    </p>
                    <span className="text-xl font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                      {scorePercent}%
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {scorePercent >= 80
                      ? 'Superaste el 80% requerido. El tema quedó marcado como dominado en tu ruta.'
                      : 'Necesitas al menos 80% para dominar este tema. Tus errores se guardaron en Repaso.'}
                  </p>
                </div>
              )}

              {!loadingQuiz &&
                questions.map((q, idx) => {
                  const res = results?.find((r) => r.id === q.id);
                  const currentOrder = wordOrders[q.id] || [];

                  return (
                    <div
                      key={q.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono">0{idx + 1}.</span>
                        <span>{q.instructionEs}</span>
                      </div>

                      {q.type !== 'word_order' && (
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {q.promptText}
                        </p>
                      )}

                      {q.hintEs && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Pista: {q.hintEs}
                        </p>
                      )}

                      {q.type === 'word_order' ? (
                        <div className="space-y-2.5">
                          <div className="min-h-[48px] p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex flex-wrap gap-2">
                            {currentOrder.length === 0 ? (
                              <span className="text-xs text-slate-400">
                                Toca las palabras en orden para construir la frase...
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
                                  className="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-medium"
                                >
                                  {q.scrambledWords[wIdx]}
                                </button>
                              ))
                            )}
                          </div>
                          <div className="flex flex-wrap gap-2">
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
                                onClick={() =>
                                  setWordOrders((prev) => ({ ...prev, [q.id]: [] }))
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                              >
                                <RotateCcw className="w-3.5 h-3.5" /> Reiniciar
                              </button>
                            )}
                          </div>
                        </div>
                      ) : (
                        <input
                          type="text"
                          disabled={Boolean(results)}
                          value={answers[q.id] || ''}
                          onChange={(e) =>
                            setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                          }
                          placeholder="Escribe tu respuesta en inglés..."
                          className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                        />
                      )}

                      {res && (
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
                          <div className="flex items-start gap-2">
                            {res.isCorrect ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                            )}
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-slate-100">
                                {res.correctedSentence}
                              </p>
                              <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                                {res.explanationEs}
                              </p>
                              {res.nativeAlternative && (
                                <p className="mt-1 text-sky-700 dark:text-sky-400">
                                  Forma más nativa: “{res.nativeAlternative}”
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

              {!loadingQuiz && questions.length > 0 && (
                <div className="flex flex-wrap justify-end gap-3 pt-2">
                  {!results ? (
                    <button
                      type="button"
                      disabled={grading}
                      onClick={submitValidation}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[44px]"
                    >
                      {grading && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>Calificar validación</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => launchValidation(validatingTopic)}
                        className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 min-h-[44px]"
                      >
                        Nueva prueba distinta
                      </button>
                      <button
                        type="button"
                        onClick={() => setValidatingTopic(null)}
                        className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[44px]"
                      >
                        Listo
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
