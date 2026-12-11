import React, { useEffect, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Languages,
  Loader2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { aiApi } from '../../services/api';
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
  ListeningExercise,
  SpeechSpeed,
} from '../../types';

interface ListeningLabProps {
  level: CEFRLevel;
  contextMode: ContextMode;
  accent: AccentPreference;
  speechSpeed: SpeechSpeed;
  recentPrompts: string[];
  savedFlashcardFronts: string[];
  onChangeAccent: (accent: AccentPreference) => void;
  onChangeSpeed: (speed: SpeechSpeed) => void;
  onLogErrors: (
    entries: Array<{
      category: ErrorCategory;
      original: string;
      correction: string;
      explanationEs: string;
      sourceModule: string;
    }>
  ) => void;
  onAddFlashcard: (card: {
    front: string;
    back: string;
    example: string;
    contextTag: string;
    level?: CEFRLevel;
  }) => void;
  onSessionComplete: (prompts: string[]) => void;
}

const listeningCache = new Map<string, ListeningExercise>();
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const ListeningLab: React.FC<ListeningLabProps> = ({
  level,
  contextMode,
  accent,
  speechSpeed,
  recentPrompts,
  savedFlashcardFronts,
  onChangeAccent,
  onChangeSpeed,
  onLogErrors,
  onAddFlashcard,
  onSessionComplete,
}) => {
  const [exercise, setExercise] = useState<ListeningExercise | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Playback state
  const [playState, setPlayState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [progress, setProgress] = useState(0);
  const [playCount, setPlayCount] = useState(0);

  // Comprehension & reveal state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [savedExpressions, setSavedExpressions] = useState<string[]>([]);

  const speechSupported = isSpeechSynthesisSupported();
  const playStateRef = useRef(playState);
  playStateRef.current = playState;

  const cacheKey = `${level}:${contextMode}`;

  const resetInteractionState = () => {
    stopSpeaking();
    setPlayState('idle');
    setProgress(0);
    setPlayCount(0);
    setSelectedAnswers({});
    setSubmitted(false);
    setShowTranscript(false);
    setShowTranslation(false);
    setSavedExpressions([]);
  };

  const fetchExercise = async (forceRefresh = true) => {
    if (!forceRefresh && listeningCache.has(cacheKey)) {
      resetInteractionState();
      setExercise(listeningCache.get(cacheKey)!);
      setLoading(false);
      setError(null);
      return;
    }

    resetInteractionState();
    setLoading(true);
    setError(null);

    try {
      const data = await aiApi.generateListening({
        level,
        contextMode,
        recentPrompts,
      });
      const normalized: ListeningExercise = {
        ...data,
        questions: Array.isArray(data.questions) ? data.questions : [],
        keyExpressions: Array.isArray(data.keyExpressions) ? data.keyExpressions : [],
      };
      listeningCache.set(cacheKey, normalized);
      setExercise(normalized);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo generar el ejercicio de comprensión auditiva.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExercise(false);
  }, [level, contextMode]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const startClip = (
    overrideAccent: AccentPreference = accent,
    overrideSpeed: SpeechSpeed = speechSpeed,
    countAsPlay = true
  ) => {
    if (!exercise?.transcriptEn) return;
    setProgress(0);
    setPlayState('playing');
    if (countAsPlay) {
      setPlayCount((c) => c + 1);
    }

    speakListeningClip(exercise.transcriptEn, overrideAccent, overrideSpeed, {
      onStart: () => {
        setPlayState('playing');
      },
      onProgress: (ratio) => {
        setProgress(Math.round(ratio * 100));
      },
      onEnd: () => {
        setPlayState('idle');
        setProgress(100);
      },
      onError: () => {
        setPlayState('idle');
      },
    });
  };

  const handleTogglePlayPause = () => {
    if (!exercise?.transcriptEn) return;
    if (playState === 'playing') {
      pauseSpeaking();
      setPlayState('paused');
    } else if (playState === 'paused') {
      resumeSpeaking();
      setPlayState('playing');
    } else {
      startClip(accent, speechSpeed, true);
    }
  };

  const handleReplay = () => {
    if (!exercise?.transcriptEn) return;
    startClip(accent, speechSpeed, true);
  };

  const handleAccentChange = (nextAccent: AccentPreference) => {
    onChangeAccent(nextAccent);
    if (playStateRef.current === 'playing' && exercise?.transcriptEn) {
      startClip(nextAccent, speechSpeed, false);
    } else if (playStateRef.current === 'paused') {
      stopSpeaking();
      setPlayState('idle');
      setProgress(0);
    }
  };

  const handleSpeedChange = (nextSpeed: SpeechSpeed) => {
    onChangeSpeed(nextSpeed);
    if (playStateRef.current === 'playing' && exercise?.transcriptEn) {
      startClip(accent, nextSpeed, false);
    } else if (playStateRef.current === 'paused') {
      stopSpeaking();
      setPlayState('idle');
      setProgress(0);
    }
  };

  const questions = Array.isArray(exercise?.questions) ? exercise.questions : [];
  const keyExpressions = Array.isArray(exercise?.keyExpressions) ? exercise.keyExpressions : [];

  const answeredCount = questions.filter((q) => Boolean(selectedAnswers[q.id])).length;
  const allAnswered = questions.length > 0 && answeredCount === questions.length;

  const correctCount = submitted
    ? questions.filter((q) => selectedAnswers[q.id] === q.correctOption).length
    : 0;

  const handleSelectOption = (questionId: string, option: string) => {
    if (submitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const handleSubmitAnswers = () => {
    if (!exercise || !allAnswered || submitted) return;
    setSubmitted(true);
    setShowTranscript(true);
    onSessionComplete([exercise.titleEs]);

    const missed = questions.filter((q) => selectedAnswers[q.id] !== q.correctOption);
    if (missed.length > 0) {
      onLogErrors(
        missed.map((q) => ({
          category: 'listening',
          original: `${q.questionEs} → Tu respuesta: ${selectedAnswers[q.id] || 'Sin responder'}`,
          correction: q.correctOption,
          explanationEs: q.explanationEs,
          sourceModule: 'Escucha',
        }))
      );
    }
  };

  const isExpressionSaved = (en: string) => {
    const normalized = en.trim().toLowerCase();
    return (
      savedExpressions.includes(normalized) ||
      savedFlashcardFronts.some((f) => f.trim().toLowerCase() === normalized)
    );
  };

  const handleSaveExpression = (expr: { en: string; es: string; example: string }) => {
    const normalized = expr.en.trim().toLowerCase();
    if (isExpressionSaved(expr.en)) return;
    onAddFlashcard({
      front: expr.en,
      back: expr.es,
      example: expr.example,
      contextTag: 'Escucha',
      level,
    });
    setSavedExpressions((prev) => [...prev, normalized]);
  };

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 md:pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="hidden md:flex flex-wrap items-center gap-3">
          {/* Accent Selector */}
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700">
            {(
              [
                { id: 'en-US', label: 'Acento US' },
                { id: 'en-GB', label: 'Acento UK' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleAccentChange(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium min-h-[34px] whitespace-nowrap transition-colors ${
                  accent === opt.id
                    ? 'bg-white dark:bg-slate-950 text-sky-700 dark:text-sky-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Speed Selector */}
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700">
            {(
              [
                { id: 'normal', label: 'Normal 1x' },
                { id: 'slow', label: 'Lenta 0.75x' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSpeedChange(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium min-h-[34px] whitespace-nowrap transition-colors ${
                  speechSpeed === opt.id
                    ? 'bg-white dark:bg-slate-950 text-sky-700 dark:text-sky-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <span className="md:hidden text-xs font-mono text-slate-500 dark:text-slate-400">
          {accent === 'en-GB' ? 'Acento UK' : 'Acento US'} · {speechSpeed === 'slow' ? '0.75x' : '1x'}
        </span>

        <button
          type="button"
          disabled={loading}
          onClick={() => fetchExercise(true)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[38px] md:min-h-[40px] whitespace-nowrap disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Nuevo audio</span>
        </button>
      </div>

      {!speechSupported && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-sm text-amber-800 dark:text-amber-300">
          Tu navegador no admite reproducción de voz integrada. Puedes usar “Ver transcripción” para leer el diálogo.
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300 space-y-3">
          <p className="leading-relaxed">{error}</p>
          <button
            type="button"
            onClick={() => fetchExercise(true)}
            className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-500 min-h-[36px]"
          >
            Reintentar
          </button>
        </div>
      )}

      {loading && (
        <div className="py-16 flex flex-col items-center gap-3">
          <Loader2 className="w-7 h-7 animate-spin text-sky-500" />
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Preparando tu audio de escucha...
          </p>
        </div>
      )}

      {!loading && exercise && (
        <div className="space-y-6">
          {/* Audio Player Card (Transcript Hidden Initially) */}
          <section className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {exercise.contextLabelEs} · Nivel {level} · {exercise.speakerRoleEs}
                </p>
                <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 dark:text-white">
                  {exercise.titleEs}
                </h2>
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                <Headphones className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>
                  {playCount === 0
                    ? 'Sin escuchar aún'
                    : `Escuchado ${playCount} ${playCount === 1 ? 'vez' : 'veces'}`}
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Escucha el audio primero sin leer el texto. Puedes repetirlo las veces que necesites y
              ajustar la velocidad o el acento antes de responder.
            </p>

            {/* Player Surface */}
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={!speechSupported}
                  onClick={handleTogglePlayPause}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[46px] min-w-[148px] whitespace-nowrap transition-colors disabled:opacity-50"
                >
                  {playState === 'playing' ? (
                    <>
                      <Pause className="w-4 h-4 fill-current" />
                      <span>Pausar</span>
                    </>
                  ) : playState === 'paused' ? (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      <span>Continuar</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      <span>Reproducir</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={!speechSupported}
                  onClick={handleReplay}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[46px] whitespace-nowrap disabled:opacity-50"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Repetir desde el inicio</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowTranscript((v) => !v)}
                  className="sm:ml-auto inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 min-h-[40px] whitespace-nowrap"
                >
                  {showTranscript ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Ocultar transcripción</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Ver transcripción</span>
                    </>
                  )}
                </button>
              </div>

              {/* Progress Track */}
              <div className="space-y-1.5">
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-sky-600 dark:bg-sky-400 transition-all duration-200 ${
                      playState === 'playing' && progress === 0 ? 'w-1/6 animate-pulse' : ''
                    }`}
                    style={
                      playState === 'playing' && progress === 0
                        ? undefined
                        : { width: `${progress}%` }
                    }
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>
                    {playState === 'playing'
                      ? 'Reproduciendo...'
                      : playState === 'paused'
                        ? 'En pausa'
                        : progress === 100
                          ? 'Audio completado'
                          : 'Listo para escuchar'}
                  </span>
                  <span>
                    {accent === 'en-GB' ? 'UK' : 'US'} · {speechSpeed === 'slow' ? '0.75x' : '1x'}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Comprehension Questions Card */}
          {questions.length > 0 && (
            <section className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold font-display text-slate-900 dark:text-white">
                    Preguntas de comprensión
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Responde según lo que entendiste del audio. Al comprobar se revelará la
                    transcripción y las expresiones clave.
                  </p>
                </div>
                <span className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                  {submitted
                    ? `${correctCount} de ${questions.length} aciertos`
                    : `${answeredCount}/${questions.length} respondidas`}
                </span>
              </div>

              <div className="space-y-6">
                {questions.map((q, qIdx) => {
                  const chosen = selectedAnswers[q.id];
                  const isCorrect = submitted && chosen === q.correctOption;
                  const safeOptions = Array.isArray(q.options) ? q.options : [];

                  return (
                    <div
                      key={q.id || qIdx}
                      className="space-y-3 pb-6 border-b border-slate-100 dark:border-slate-800 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-snug">
                          <span className="font-mono text-sky-600 dark:text-sky-400 mr-2">
                            {qIdx + 1}.
                          </span>
                          {q.questionEs}
                        </p>
                        {submitted &&
                          (isCorrect ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                          ))}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {safeOptions.map((option, optIdx) => {
                          const isSelected = chosen === option;
                          const isRightOption = option === q.correctOption;

                          let btnStyle =
                            'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-sky-400 dark:hover:border-sky-600';

                          if (!submitted && isSelected) {
                            btnStyle =
                              'bg-sky-50 dark:bg-sky-950/60 border-sky-500 text-sky-900 dark:text-sky-100';
                          } else if (submitted && isRightOption) {
                            btnStyle =
                              'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200';
                          } else if (submitted && isSelected && !isRightOption) {
                            btnStyle =
                              'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200';
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={submitted}
                              onClick={() => handleSelectOption(q.id, option)}
                              className={`text-left px-4 py-3 rounded-xl border text-sm transition-all min-h-[46px] flex items-start gap-2.5 ${btnStyle}`}
                            >
                              <span className="font-mono text-xs font-bold opacity-70 mt-0.5 shrink-0">
                                {OPTION_LETTERS[optIdx] || optIdx + 1}.
                              </span>
                              <span className="leading-snug">{option}</span>
                            </button>
                          );
                        })}
                      </div>

                      {submitted && q.explanationEs && (
                        <div
                          className={`p-3.5 rounded-xl text-xs leading-relaxed border ${
                            isCorrect
                              ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-900/60 text-emerald-900 dark:text-emerald-200'
                              : 'bg-rose-50/70 dark:bg-rose-950/25 border-rose-200 dark:border-rose-900/60 text-rose-900 dark:text-rose-200'
                          }`}
                        >
                          <strong className="font-semibold">
                            {isCorrect ? 'Correcto: ' : 'Para tener en cuenta: '}
                          </strong>
                          {q.explanationEs}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Submit / Result Footer */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                {!submitted ? (
                  <button
                    type="button"
                    disabled={!allAnswered}
                    onClick={handleSubmitAnswers}
                    className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[46px] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                  >
                    Comprobar respuestas
                  </button>
                ) : (
                  <div className="w-full flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        Resultado: {correctCount} de {questions.length} correctas
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {correctCount === questions.length
                          ? 'Excelente comprensión. Vuelve a escuchar el audio leyendo la transcripción para afinar el oído.'
                          : 'Las preguntas falladas se guardaron en tu diario de errores para repasarlas luego.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => fetchExercise(true)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold min-h-[40px] whitespace-nowrap"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Siguiente audio</span>
                    </button>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Revealed Transcript & Key Expressions Card */}
          {(submitted || showTranscript) && (
            <section className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold font-display text-slate-900 dark:text-white">
                    Transcripción completa
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Escucha de nuevo mientras lees para conectar sonido y escritura.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!speechSupported}
                    onClick={handleReplay}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:bg-slate-50 dark:hover:bg-slate-800 min-h-[36px]"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Escuchar de nuevo</span>
                  </button>

                  {exercise.translationEs && (
                    <button
                      type="button"
                      onClick={() => setShowTranslation((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 min-h-[36px]"
                    >
                      <Languages className="w-3.5 h-3.5" />
                      <span>{showTranslation ? 'Ocultar traducción' : 'Ver traducción'}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-base text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-line">
                  “{exercise.transcriptEn}”
                </p>

                {showTranslation && exercise.translationEs && (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Traducción al español
                    </p>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {exercise.translationEs}
                    </p>
                  </div>
                )}
              </div>

              {/* Key Expressions */}
              {keyExpressions.length > 0 && (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Expresiones clave del audio
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {keyExpressions.map((expr, idx) => {
                      const alreadySaved = isExpressionSaved(expr.en);
                      return (
                        <div
                          key={idx}
                          className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-bold text-slate-900 dark:text-white">
                                {expr.en}
                              </p>
                              <button
                                type="button"
                                onClick={() => speakEnglish(expr.en, accent, speechSpeed)}
                                aria-label={`Escuchar ${expr.en}`}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-sky-600 dark:hover:text-sky-400 shrink-0"
                              >
                                <Volume2 className="w-4 h-4" />
                              </button>
                            </div>
                            <p className="text-xs font-medium text-sky-700 dark:text-sky-300">
                              {expr.es}
                            </p>
                            {expr.example && (
                              <p className="text-xs text-slate-600 dark:text-slate-400 italic leading-relaxed">
                                “{expr.example}”
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            disabled={alreadySaved}
                            onClick={() => handleSaveExpression(expr)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:bg-white dark:hover:bg-slate-800 disabled:text-emerald-600 dark:disabled:text-emerald-400 disabled:border-emerald-200 dark:disabled:border-emerald-900/60 min-h-[36px] transition-colors"
                          >
                            {alreadySaved ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Guardada en Repaso</span>
                              </>
                            ) : (
                              <>
                                <BookmarkPlus className="w-3.5 h-3.5" />
                                <span>Guardar para repasar</span>
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
};
