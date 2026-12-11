import React, { useEffect, useMemo, useState } from 'react';
import {
  BookmarkPlus,
  BookOpen,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { CEFR_LEVELS } from '../../data/curriculum';
import { CURATED_READINGS } from '../../data/readings';
import { aiApi } from '../../services/api';
import { getCachedReadings, saveCachedReading } from '../../services/readingCache';
import {
  isSpeechSynthesisSupported,
  pauseSpeaking,
  resumeSpeaking,
  speakEnglish,
  speakListeningClip,
  stopSpeaking,
} from '../../services/speech';
import type {
  AccentPreference,
  CEFRLevel,
  ContextMode,
  ErrorCategory,
  ReadingKeyExpression,
  ReadingPassage,
  SpeechSpeed,
} from '../../types';

interface ReadingLabProps {
  level: CEFRLevel;
  selectedLevel?: CEFRLevel;
  onChangeSelectedLevel?: (level: CEFRLevel) => void;
  contextMode: ContextMode;
  accent: AccentPreference;
  speechSpeed: SpeechSpeed;
  savedFlashcardFronts: string[];
  onChangeAccent: (accent: AccentPreference) => void;
  onChangeSpeed: (speed: SpeechSpeed) => void;
  onOpenDictionary: (query: string) => void;
  onAddFlashcard: (card: {
    front: string;
    back: string;
    example: string;
    contextTag: string;
    level?: CEFRLevel;
  }) => void;
  onLogErrors: (
    entries: Array<{
      category: ErrorCategory;
      original: string;
      correction: string;
      explanationEs: string;
      sourceModule: string;
    }>
  ) => void;
  onSessionComplete: (prompts: string[]) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function cleanWordForLookup(token: string): string {
  return token
    .replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, '')
    .replace(/['’]s$/i, '')
    .trim();
}

interface TextSegment {
  text: string;
  expression?: ReadingKeyExpression;
}

function splitParagraphWithExpressions(
  paragraph: string,
  expressions: ReadingKeyExpression[]
): TextSegment[] {
  const validExprs = expressions
    .filter((expr) => expr.en.trim().length > 1)
    .sort((a, b) => b.en.trim().length - a.en.trim().length);

  if (validExprs.length === 0) {
    return [{ text: paragraph }];
  }

  const exprMap = new Map<string, ReadingKeyExpression>();
  validExprs.forEach((expr) => {
    exprMap.set(expr.en.trim().toLowerCase(), expr);
  });

  const pattern = new RegExp(
    `(${validExprs.map((e) => escapeRegex(e.en.trim())).join('|')})`,
    'gi'
  );

  const parts = paragraph.split(pattern);
  return parts
    .filter((part) => part.length > 0)
    .map((part) => {
      const matched = exprMap.get(part.toLowerCase());
      return matched ? { text: part, expression: matched } : { text: part };
    });
}

export const ReadingLab: React.FC<ReadingLabProps> = ({
  level,
  selectedLevel: controlledLevel,
  onChangeSelectedLevel,
  contextMode,
  accent,
  speechSpeed,
  savedFlashcardFronts,
  onChangeAccent,
  onChangeSpeed,
  onOpenDictionary,
  onAddFlashcard,
  onLogErrors,
  onSessionComplete,
}) => {
  const [internalLevel, setInternalLevel] = useState<CEFRLevel>(level);
  const effectiveLevel = controlledLevel ?? internalLevel;
  const setEffectiveLevel = (next: CEFRLevel) => {
    if (onChangeSelectedLevel) {
      onChangeSelectedLevel(next);
    } else {
      setInternalLevel(next);
    }
  };

  const [cachedReadings, setCachedReadings] = useState<ReadingPassage[]>(() => getCachedReadings());
  const [selectedReadingId, setSelectedReadingId] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Audio state
  const [playState, setPlayState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [progress, setProgress] = useState(0);
  const speechSupported = isSpeechSynthesisSupported();

  // Quiz & translation state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [savedExpressions, setSavedExpressions] = useState<string[]>([]);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const availableReadings = useMemo(() => {
    const localForLevel = CURATED_READINGS.filter((r) => r.level === effectiveLevel);
    const aiForLevel = cachedReadings.filter((r) => r.level === effectiveLevel);

    const combined = [...aiForLevel, ...localForLevel];
    if (contextMode === 'mixed') return combined;

    // Prioritize matching context while keeping all readings of this level accessible
    return [...combined].sort((a, b) => {
      const aMatch = a.context === contextMode ? 0 : 1;
      const bMatch = b.context === contextMode ? 0 : 1;
      return aMatch - bMatch;
    });
  }, [effectiveLevel, cachedReadings, contextMode]);

  const activeReading: ReadingPassage | undefined = useMemo(() => {
    if (availableReadings.length === 0) return undefined;
    return availableReadings.find((r) => r.id === selectedReadingId) || availableReadings[0];
  }, [availableReadings, selectedReadingId]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  // Reset quiz/audio only when the active reading itself changes (never when opening dictionary!)
  useEffect(() => {
    stopSpeaking();
    setPlayState('idle');
    setProgress(0);
    setSelectedAnswers({});
    setSubmitted(false);
    setShowTranslation(false);
    setSavedExpressions([]);
  }, [activeReading?.id]);

  // Ensure selectedReadingId aligns when switching level
  useEffect(() => {
    if (
      availableReadings.length > 0 &&
      !availableReadings.some((r) => r.id === selectedReadingId)
    ) {
      setSelectedReadingId(availableReadings[0].id);
    }
  }, [availableReadings, selectedReadingId]);

  const handlePlayToggle = () => {
    if (!activeReading || !speechSupported) return;
    if (playState === 'playing') {
      pauseSpeaking();
      setPlayState('paused');
      return;
    }
    if (playState === 'paused') {
      resumeSpeaking();
      setPlayState('playing');
      return;
    }

    setPlayState('playing');
    setProgress(0);
    speakListeningClip(activeReading.bodyEn, accent, speechSpeed, {
      onStart: () => setPlayState('playing'),
      onProgress: (ratio) => setProgress(ratio),
      onEnd: () => {
        setPlayState('idle');
        setProgress(1);
      },
      onError: () => {
        setPlayState('idle');
      },
    });
  };

  const handleReplay = () => {
    if (!activeReading || !speechSupported) return;
    stopSpeaking();
    setPlayState('playing');
    setProgress(0);
    speakListeningClip(activeReading.bodyEn, accent, speechSpeed, {
      onStart: () => setPlayState('playing'),
      onProgress: (ratio) => setProgress(ratio),
      onEnd: () => {
        setPlayState('idle');
        setProgress(1);
      },
      onError: () => setPlayState('idle'),
    });
  };

  const handleToggleSpeed = () => {
    const nextSpeed: SpeechSpeed = speechSpeed === 'normal' ? 'slow' : 'normal';
    onChangeSpeed(nextSpeed);
    if (activeReading && speechSupported && playState !== 'idle') {
      stopSpeaking();
      setPlayState('playing');
      setProgress(0);
      speakListeningClip(activeReading.bodyEn, accent, nextSpeed, {
        onStart: () => setPlayState('playing'),
        onProgress: (ratio) => setProgress(ratio),
        onEnd: () => {
          setPlayState('idle');
          setProgress(1);
        },
        onError: () => setPlayState('idle'),
      });
    }
  };

  const handleGenerateNewReading = async () => {
    setGenerating(true);
    setError(null);
    stopSpeaking();
    setPlayState('idle');
    try {
      const generated = await aiApi.generateReading({
        level: effectiveLevel,
        contextMode,
        excludeTitles: availableReadings.map((r) => r.titleEs),
      });
      const updated = saveCachedReading(generated);
      setCachedReadings(updated);
      setSelectedReadingId(generated.id);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo generar una nueva lectura en este momento.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleSelectOption = (questionId: string, option: string) => {
    if (submitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const allQuestionsAnswered = Boolean(
    activeReading &&
      activeReading.questions.length > 0 &&
      activeReading.questions.every((q) => Boolean(selectedAnswers[q.id]))
  );

  const correctCount = useMemo(() => {
    if (!activeReading || !submitted) return 0;
    return activeReading.questions.filter(
      (q) => selectedAnswers[q.id] === q.correctOption
    ).length;
  }, [activeReading, selectedAnswers, submitted]);

  const handleSubmitAnswers = () => {
    if (!activeReading || !allQuestionsAnswered || submitted) return;
    setSubmitted(true);

    const wrongEntries = activeReading.questions
      .filter((q) => selectedAnswers[q.id] !== q.correctOption)
      .map((q) => ({
        category: 'vocabulary' as ErrorCategory,
        original: `${q.questionEs} → "${selectedAnswers[q.id]}"`,
        correction: q.correctOption,
        explanationEs: q.explanationEs,
        sourceModule: `Lectura ${activeReading.level}: ${activeReading.titleEs}`,
      }));

    if (wrongEntries.length > 0) {
      onLogErrors(wrongEntries);
    }

    onSessionComplete([activeReading.titleEs]);
  };

  const handleRetryQuiz = () => {
    setSelectedAnswers({});
    setSubmitted(false);
    setShuffleSeed((s) => s + 1);
  };

  const shuffledOptionsByQuestion = useMemo(() => {
    const map: Record<string, string[]> = {};
    if (!activeReading) return map;
    for (const q of activeReading.questions) {
      map[q.id] = shuffleArray(q.options);
    }
    return map;
  }, [activeReading?.id, shuffleSeed]);

  const isExpressionSaved = (exprEn: string) => {
    const normalized = exprEn.trim().toLowerCase();
    return (
      savedExpressions.includes(normalized) ||
      savedFlashcardFronts.some((f) => f.trim().toLowerCase() === normalized)
    );
  };

  const handleSaveExpression = (expr: ReadingKeyExpression) => {
    if (!activeReading || isExpressionSaved(expr.en)) return;
    onAddFlashcard({
      front: expr.en,
      back: `${expr.es}${expr.noteEs ? ` — ${expr.noteEs}` : ''}`,
      example: activeReading.bodyEn.split(/(?<=[.!?])\s+/).find((s) =>
        s.toLowerCase().includes(expr.en.toLowerCase())
      ) || expr.en,
      contextTag: `Lectura ${activeReading.level}`,
      level: activeReading.level,
    });
    setSavedExpressions((prev) => [...prev, expr.en.trim().toLowerCase()]);
  };

  const paragraphs = useMemo(() => {
    if (!activeReading) return [];
    return activeReading.bodyEn
      .split('\n')
      .map((p) => p.trim())
      .filter(Boolean);
  }, [activeReading]);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Desktop Top Controls (Level selector + AI generate button) */}
      <div className="hidden md:flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
            Nivel:
          </span>
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {CEFR_LEVELS.map(({ level: lvl }) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setEffectiveLevel(lvl)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors min-h-[36px] ${
                  effectiveLevel === lvl
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleGenerateNewReading}
          disabled={generating}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold min-h-[42px] transition-colors cursor-pointer"
        >
          {generating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Generando lectura…</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Generar lectura nueva con IA</span>
            </>
          )}
        </button>
      </div>

      {/* Passage Selector Strip + Mobile Generate Button */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
          {availableReadings.map((reading, index) => {
            const active = activeReading?.id === reading.id;
            return (
              <button
                key={reading.id}
                type="button"
                onClick={() => setSelectedReadingId(reading.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer ${
                  active
                    ? 'bg-sky-50 dark:bg-sky-950/70 border-sky-400 dark:border-sky-600 text-sky-800 dark:text-sky-200'
                    : 'bg-white dark:bg-[#0f172a] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {reading.isAiGenerated ? (
                  <Sparkles className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                ) : (
                  <FileText className="w-3.5 h-3.5 opacity-70 shrink-0" />
                )}
                <span>
                  {reading.isAiGenerated
                    ? reading.formatLabelEs
                    : `Lectura ${index + 1}`}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleGenerateNewReading}
          disabled={generating}
          className="md:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-xs font-semibold min-h-[40px] whitespace-nowrap shrink-0"
        >
          {generating ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Generando…</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>Nueva lectura IA</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 p-4 text-sm text-rose-800 dark:text-rose-200 flex flex-wrap items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-xs font-semibold underline underline-offset-2"
          >
            Ocultar
          </button>
        </div>
      )}

      {activeReading && (
        <div className="space-y-5">
          {/* Passage Card */}
          <article className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-4">
            {/* Header metadata */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 px-2 py-0.5 rounded-md">
                    {activeReading.level}
                  </span>
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    {activeReading.formatLabelEs}
                  </span>
                  {activeReading.isAiGenerated && (
                    <span className="inline-flex items-center gap-1 font-medium text-sky-600 dark:text-sky-400">
                      <Sparkles className="w-3 h-3" />
                      IA · guardado local
                    </span>
                  )}
                </div>
                <h2 className="text-lg sm:text-xl font-bold font-display text-slate-900 dark:text-white leading-snug">
                  {activeReading.titleEs}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeReading.authorOrSourceEs}
                </p>
              </div>

              {/* Audio Controls */}
              {speechSupported && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePlayToggle}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold min-h-[40px] cursor-pointer transition-colors"
                  >
                    {playState === 'playing' ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Pausar</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>{playState === 'paused' ? 'Reanudar' : 'Escuchar'}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleSpeed}
                    title={
                      speechSpeed === 'normal'
                        ? 'Velocidad normal (1x). Toca para cambiar a lenta (0.75x)'
                        : 'Velocidad lenta (0.75x). Toca para cambiar a normal (1x)'
                    }
                    aria-label={`Velocidad de lectura: ${speechSpeed === 'normal' ? '1x' : '0.75x'}. Toca para cambiar`}
                    className={`inline-flex items-center justify-center px-2.5 py-2 rounded-xl border text-xs font-mono font-bold min-h-[40px] min-w-[46px] transition-colors cursor-pointer ${
                      speechSpeed === 'slow'
                        ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-300 dark:border-sky-700 text-sky-700 dark:text-sky-300'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {speechSpeed === 'normal' ? '1x' : '0.75x'}
                  </button>

                  {playState !== 'idle' && (
                    <button
                      type="button"
                      onClick={handleReplay}
                      aria-label="Volver a escuchar desde el inicio"
                      className="inline-flex items-center justify-center p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[40px] min-w-[40px] cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  )}

                  {/* Desktop US/UK selector */}
                  <div className="hidden md:inline-flex items-center gap-1 ml-1">
                    <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0.5">
                      {(['en-US', 'en-GB'] as const).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => onChangeAccent(opt)}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                            accent === opt
                              ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {opt === 'en-US' ? 'US' : 'UK'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Subtle audio progress bar when active */}
            {playState !== 'idle' && (
              <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-sky-500 transition-all duration-200"
                  style={{ width: `${Math.max(4, Math.round(progress * 100))}%` }}
                />
              </div>
            )}

            {/* Interactive reading helper tip */}
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Search className="w-3.5 h-3.5 text-sky-500 shrink-0" />
              <span>
                Toca cualquier palabra o expresión subrayada para consultarla en el diccionario sin perder tu avance.
              </span>
            </div>

            {/* Interactive English Passage Body */}
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 space-y-3 text-[15px] sm:text-base leading-relaxed text-slate-900 dark:text-slate-100">
              {paragraphs.map((para, pIdx) => {
                const segments = splitParagraphWithExpressions(para, activeReading.keyExpressions);
                return (
                  <p key={pIdx} className="leading-[1.8]">
                    {segments.map((seg, sIdx) => {
                      if (seg.expression) {
                        const expr = seg.expression;
                        const prevText = sIdx > 0 ? segments[sIdx - 1].text : '';
                        const nextText = sIdx < segments.length - 1 ? segments[sIdx + 1].text : '';
                        const prevEndsWithOpenPunct = /[("'‘“\[—–-]$/.test(prevText);
                        const nextStartsWithPunct = /^[.,!?;:)'’"”\]—–-]/.test(nextText);
                        const leftPad = prevEndsWithOpenPunct
                          ? 'pl-0'
                          : prevText.endsWith(' ')
                            ? 'pl-0.5 -ml-0.5'
                            : 'pl-0.5';
                        const rightPad = nextStartsWithPunct
                          ? 'pr-0'
                          : nextText.startsWith(' ')
                            ? 'pr-0.5 -mr-0.5'
                            : 'pr-0.5';
                        return (
                          <button
                            key={`${pIdx}-expr-${sIdx}`}
                            type="button"
                            onClick={() => onOpenDictionary(expr.en)}
                            title={`${expr.es} — Abrir en el diccionario`}
                            className={`inline py-0.5 ${leftPad} ${rightPad} rounded-sm bg-sky-500/12 dark:bg-sky-400/15 border-b-2 border-sky-500/70 text-sky-900 dark:text-sky-200 font-medium hover:bg-sky-500/25 transition-colors cursor-pointer`}
                          >
                            {seg.text}
                          </button>
                        );
                      }

                      // Split regular text into whitespace & tokens so individual words are tappable
                      const tokens = seg.text.split(/(\s+)/);
                      return (
                        <React.Fragment key={`${pIdx}-seg-${sIdx}`}>
                          {tokens.map((tok, tIdx) => {
                            if (/^\s+$/.test(tok)) {
                              return <React.Fragment key={tIdx}>{tok}</React.Fragment>;
                            }
                            const cleaned = cleanWordForLookup(tok);
                            if (cleaned.length < 2 || !/[A-Za-z]/.test(cleaned)) {
                              return <React.Fragment key={tIdx}>{tok}</React.Fragment>;
                            }
                            return (
                              <button
                                key={tIdx}
                                type="button"
                                onClick={() => onOpenDictionary(cleaned)}
                                className="inline rounded hover:bg-slate-200/80 dark:hover:bg-slate-800 hover:text-sky-700 dark:hover:text-sky-300 transition-colors cursor-pointer px-0.5 -mx-0.5"
                              >
                                {tok}
                              </button>
                            );
                          })}
                        </React.Fragment>
                      );
                    })}
                  </p>
                );
              })}
            </div>

            {/* Translation toggle */}
            {activeReading.translationEs && (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => setShowTranslation((v) => !v)}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 min-h-[36px] cursor-pointer"
                >
                  {showTranslation ? (
                    <>
                      <EyeOff className="w-4 h-4" />
                      <span>Ocultar traducción al español</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4" />
                      <span>Ver traducción completa al español</span>
                    </>
                  )}
                </button>

                {showTranslation && (
                  <div className="rounded-xl bg-slate-100/80 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 p-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {activeReading.translationEs}
                  </div>
                )}
              </div>
            )}

          </article>

          {/* Comprehension & Inference Questions */}
          <section className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold font-display text-slate-900 dark:text-white">
                  Preguntas de comprensión e inferencia
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Responde con base en lo que dice e implica el texto.
                </p>
              </div>

              {submitted && (
                <div
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    correctCount === activeReading.questions.length
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                      : 'bg-sky-50 dark:bg-sky-950/50 border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {correctCount} / {activeReading.questions.length} correctas
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-5">
              {activeReading.questions.map((q, qIdx) => {
                const chosen = selectedAnswers[q.id];
                const isRight = submitted && chosen === q.correctOption;

                return (
                  <div
                    key={q.id}
                    className="space-y-2.5 pb-4 border-b border-slate-100 dark:border-slate-800 last:border-b-0 last:pb-0"
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      <span className="font-mono text-sky-600 dark:text-sky-400 mr-2">
                        {qIdx + 1}.
                      </span>
                      {q.questionEs}
                    </p>

                    <div className="grid grid-cols-1 gap-2">
                      {(shuffledOptionsByQuestion[q.id] || q.options).map((opt, optIdx) => {
                        const isSelected = chosen === opt;
                        const isCorrectOption = opt === q.correctOption;

                        let optionStyle =
                          'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-sky-400 dark:hover:border-sky-600';

                        if (!submitted && isSelected) {
                          optionStyle =
                            'bg-sky-50 dark:bg-sky-950/60 border-sky-500 text-sky-900 dark:text-sky-100 ring-1 ring-sky-500/30';
                        } else if (submitted && isCorrectOption) {
                          optionStyle =
                            'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200';
                        } else if (submitted && isSelected && !isCorrectOption) {
                          optionStyle =
                            'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200';
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={submitted}
                            onClick={() => handleSelectOption(q.id, opt)}
                            className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-all flex items-start gap-2.5 min-h-[44px] ${optionStyle} ${
                              submitted ? 'cursor-default' : 'cursor-pointer'
                            }`}
                          >
                            <span className="font-mono font-bold text-xs mt-0.5 shrink-0 opacity-75">
                              {OPTION_LETTERS[optIdx] || optIdx + 1}.
                            </span>
                            <span className="flex-1 leading-snug">{opt}</span>
                            {submitted && isCorrectOption && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                            )}
                            {submitted && isSelected && !isCorrectOption && (
                              <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {submitted && (
                      <div
                        className={`rounded-xl p-3 text-xs leading-relaxed border ${
                          isRight
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200'
                            : 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200'
                        }`}
                      >
                        <span className="font-semibold">
                          {isRight ? '¡Correcto! ' : 'Explicación: '}
                        </span>
                        {q.explanationEs}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              {!submitted ? (
                <button
                  type="button"
                  onClick={handleSubmitAnswers}
                  disabled={!allQuestionsAnswered}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold min-h-[44px] transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Comprobar respuestas</span>
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleRetryQuiz}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold min-h-[44px] cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Intentar de nuevo</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleGenerateNewReading}
                    disabled={generating}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-sm font-semibold min-h-[44px] cursor-pointer"
                  >
                    {generating ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                    <span>Generar lectura nueva con IA</span>
                  </button>
                </div>
              )}

              {submitted && correctCount < activeReading.questions.length && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Los desaciertos se guardaron automáticamente en tu Diario de Errores.
                </p>
              )}
            </div>
          </section>

          {/* Key Expressions Strip (placed after questions so hints aren't spoiled upfront) */}
          {activeReading.keyExpressions.length > 0 && (
            <section className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-sky-500" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Expresiones clave del texto
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeReading.keyExpressions.map((expr) => {
                  const saved = isExpressionSaved(expr.en);
                  return (
                    <div
                      key={expr.en}
                      className="rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-3 flex flex-col justify-between gap-2"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenDictionary(expr.en)}
                            className="text-left text-sm font-bold text-sky-700 dark:text-sky-300 hover:underline underline-offset-2 cursor-pointer"
                          >
                            {expr.en}
                          </button>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => speakEnglish(expr.en, accent, speechSpeed)}
                              aria-label={`Escuchar ${expr.en}`}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-300 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenDictionary(expr.en)}
                              aria-label={`Abrir ${expr.en} en el diccionario`}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-300 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Search className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs font-medium text-slate-700 dark:text-slate-200 mt-0.5">
                          {expr.es}
                        </p>
                        {expr.noteEs && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                            {expr.noteEs}
                          </p>
                        )}
                      </div>

                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => handleSaveExpression(expr)}
                          disabled={saved}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                            saved
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60'
                              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-sky-400'
                          }`}
                        >
                          {saved ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>En Repaso</span>
                            </>
                          ) : (
                            <>
                              <BookmarkPlus className="w-3 h-3" />
                              <span>Guardar en Repaso</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
