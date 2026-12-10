import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Square,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { aiApi } from '../services/api';
import { blobToBase64, getSupportedAudioMimeType, speakEnglish } from '../services/speech';
import type {
  AccentPreference,
  CEFRLevel,
  ContextMode,
  ErrorCategory,
  PronunciationEvaluation,
  QuickSessionBundle,
  QuizGradeResult,
  SpeechSpeed,
  WritingEvaluation,
} from '../types';

interface QuickSessionModalProps {
  level: CEFRLevel;
  contextMode: ContextMode;
  silentMode: boolean;
  accent: AccentPreference;
  speechSpeed: SpeechSpeed;
  recentPrompts: string[];
  onClose: () => void;
  onLogErrors: (
    entries: Array<{
      category: ErrorCategory;
      original: string;
      correction: string;
      explanationEs: string;
      sourceModule: string;
    }>
  ) => void;
  onDeferVoice: (sentence: string, translationEs: string, tipEs: string) => void;
  onComplete: (promptsUsed: string[]) => void;
}

export const QuickSessionModal: React.FC<QuickSessionModalProps> = ({
  level,
  contextMode,
  silentMode,
  accent,
  speechSpeed,
  recentPrompts,
  onClose,
  onLogErrors,
  onDeferVoice,
  onComplete,
}) => {
  const [bundle, setBundle] = useState<QuickSessionBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Grammar
  const [grammarAnswers, setGrammarAnswers] = useState<Record<string, string>>({});
  const [grammarResults, setGrammarResults] = useState<QuizGradeResult[] | null>(null);
  const [gradingGrammar, setGradingGrammar] = useState(false);

  // Step 2: Voice / Silent Listening
  const [isRecording, setIsRecording] = useState(false);
  const [evaluatingAudio, setEvaluatingAudio] = useState(false);
  const [audioEval, setAudioEval] = useState<PronunciationEvaluation | null>(null);
  const [voiceDeferred, setVoiceDeferred] = useState(false);
  const [selectedWordIndices, setSelectedWordIndices] = useState<number[]>([]);
  const [silentChecked, setSilentChecked] = useState<boolean | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Step 3: Micro-Writing
  const [writingText, setWritingText] = useState('');
  const [gradingWriting, setGradingWriting] = useState(false);
  const [writingEval, setWritingEval] = useState<WritingEvaluation | null>(null);

  const loadSession = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await aiApi.generateQuickSession({ level, contextMode, recentPrompts });
      if (!data || !Array.isArray(data.grammarItems) || data.grammarItems.length === 0) {
        setBundle(null);
        setError('No se pudo preparar la sesión rápida en este momento. Intenta de nuevo en unos segundos.');
        return;
      }
      setBundle(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message.trim() : '';
      setError(msg || 'No se pudo iniciar la sesión rápida. Intenta de nuevo en unos segundos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSession();
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const handleGradeGrammar = async () => {
    if (!bundle) return;
    setGradingGrammar(true);
    setError(null);
    try {
      const res = await aiApi.gradeQuiz({
        level,
        items: bundle.grammarItems.map((g) => ({
          id: g.id,
          type: g.type,
          promptText: g.promptText,
          expectedAnswer: g.expectedAnswer,
          userAnswer: grammarAnswers[g.id]?.trim() || '(vacío)',
          errorCategory: g.errorCategory,
        })),
      });
      setGrammarResults(res.results);
      const wrong = res.results
        .filter((r) => !r.isCorrect)
        .map((r) => {
          const orig = bundle.grammarItems.find((g) => g.id === r.id);
          return {
            category: r.errorCategory as ErrorCategory,
            original: grammarAnswers[r.id]?.trim() || orig?.promptText || '',
            correction: r.correctedSentence,
            explanationEs: r.explanationEs,
            sourceModule: 'Sesión rápida (Gramática)',
          };
        });
      onLogErrors(wrong);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al calificar.');
    } finally {
      setGradingGrammar(false);
    }
  };

  const startRecording = async () => {
    if (!bundle) return;
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = getSupportedAudioMimeType();
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mimeType });
        setEvaluatingAudio(true);
        try {
          const base64 = await blobToBase64(blob);
          const result = await aiApi.evaluatePronunciation({
            audioBase64: base64,
            mimeType,
            targetSentence: bundle.voicePhrase.sentence,
            level,
            accent,
          });
          const safeAudio = {
            ...result,
            strengthsEs: Array.isArray(result?.strengthsEs) ? result.strengthsEs : [],
            unclearWords: Array.isArray(result?.unclearWords) ? result.unclearWords : [],
          };
          setAudioEval(safeAudio);
          if (safeAudio.unclearWords.length > 0) {
            onLogErrors(
              safeAudio.unclearWords.slice(0, 2).map((w) => ({
                category: 'pronunciation',
                original: w.word,
                correction: `${w.word} (${w.phoneticGuide})`,
                explanationEs: `${w.issueEs} ${w.howToFixEs}`,
                sourceModule: 'Sesión rápida (Pronunciación)',
              }))
            );
          }
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Error al evaluar pronunciación.');
        } finally {
          setEvaluatingAudio(false);
        }
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setError('No se pudo acceder al micrófono. Puedes activar el Modo Silencioso o posponer voz.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const checkSilentSentence = () => {
    if (!bundle) return;
    const built = selectedWordIndices
      .map((idx) => bundle.voicePhrase.scrambledWords[idx])
      .join(' ')
      .replace(/\s+([.,!?])/g, '$1')
      .trim()
      .toLowerCase();
    const target = bundle.voicePhrase.sentence
      .replace(/[.,!?]/g, '')
      .trim()
      .toLowerCase();
    const ok = built.replace(/[.,!?]/g, '') === target;
    setSilentChecked(ok);
  };

  const handleGradeWriting = async () => {
    if (!bundle || !writingText.trim()) return;
    setGradingWriting(true);
    setError(null);
    try {
      const result = await aiApi.evaluateWriting({
        userText: writingText,
        scenarioEs: bundle.microWriting.scenarioEs,
        level,
        contextMode,
      });
      const safeWriting = {
        ...result,
        errors: Array.isArray(result?.errors) ? result.errors : [],
        suggestedFlashcards: Array.isArray(result?.suggestedFlashcards) ? result.suggestedFlashcards : [],
      };
      setWritingEval(safeWriting);
      if (safeWriting.errors.length > 0) {
        onLogErrors(
          safeWriting.errors.map((e) => ({
            category: e.category as ErrorCategory,
            original: e.original,
            correction: e.correction,
            explanationEs: e.explanationEs,
            sourceModule: 'Sesión rápida (Escritura)',
          }))
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al evaluar tu escritura.');
    } finally {
      setGradingWriting(false);
    }
  };

  const finishSession = () => {
    if (bundle) {
      onComplete([
        ...bundle.grammarItems.map((g) => g.promptText),
        bundle.voicePhrase.sentence,
        bundle.microWriting.titleEs,
      ]);
    }
    setStep(4);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 shadow-2xl my-auto overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
              Sesión rápida de 10 minutos
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Gramática · {silentMode ? 'Escucha y orden' : 'Pronunciación'} · Escritura breve
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar sesión"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[80vh] overflow-y-auto space-y-5">
          {loading && (
            <div className="py-12 flex flex-col items-center gap-3 text-center">
              <Loader2 className="w-7 h-7 animate-spin text-sky-500" />
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Preparando tu práctica...
              </p>
            </div>
          )}

          {!loading && error && (
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300 space-y-3">
              <p className="leading-relaxed">{error}</p>
              {!bundle && (
                <button
                  type="button"
                  onClick={loadSession}
                  className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-500 min-h-[36px]"
                >
                  Reintentar
                </button>
              )}
            </div>
          )}

          {!loading && !error && !bundle && (
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-sm text-amber-800 dark:text-amber-200 space-y-3">
              <p>No se pudo cargar la sesión rápida en este momento.</p>
              <button
                type="button"
                onClick={loadSession}
                className="px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-semibold hover:bg-sky-500 min-h-[36px]"
              >
                Reintentar
              </button>
            </div>
          )}

          {!loading && bundle && step <= 3 && (
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className={step === 1 ? 'font-semibold text-sky-600 dark:text-sky-400' : ''}>
                1. Gramática
              </span>
              <span>/</span>
              <span className={step === 2 ? 'font-semibold text-sky-600 dark:text-sky-400' : ''}>
                2. {silentMode ? 'Escucha' : 'Pronunciación'}
              </span>
              <span>/</span>
              <span className={step === 3 ? 'font-semibold text-sky-600 dark:text-sky-400' : ''}>
                3. Escritura
              </span>
            </div>
          )}

          {/* STEP 1: GRAMMAR */}
          {!loading && bundle && step === 1 && (
            <div className="space-y-4">
              {bundle.grammarItems.map((item, idx) => {
                const res = grammarResults?.find((r) => r.id === item.id);
                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5"
                  >
                    <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
                      Reto {idx + 1} · {item.instructionEs}
                    </p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {item.promptText}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Pista: {item.hintEs}
                    </p>
                    <input
                      type="text"
                      disabled={Boolean(grammarResults)}
                      value={grammarAnswers[item.id] || ''}
                      onChange={(e) =>
                        setGrammarAnswers((prev) => ({ ...prev, [item.id]: e.target.value }))
                      }
                      placeholder="Tu respuesta en inglés..."
                      className="w-full rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                    />
                    {res && (
                      <div className="pt-2 text-xs space-y-1">
                        <div className="flex items-center gap-1.5 font-semibold">
                          {res.isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-500" />
                          )}
                          <span className={res.isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                            {res.correctedSentence}
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300">{res.explanationEs}</p>
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="flex justify-end gap-3 pt-2">
                {!grammarResults ? (
                  <button
                    type="button"
                    disabled={gradingGrammar}
                    onClick={handleGradeGrammar}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[44px]"
                  >
                    {gradingGrammar && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Verificar bloque 1</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[44px]"
                  >
                    Continuar al bloque 2
                  </button>
                )}
              </div>
            </div>
          )}

          {/* STEP 2: VOICE OR SILENT LISTENING */}
          {!loading && bundle && step === 2 && (
            <div className="space-y-4">
              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-sky-600 dark:text-sky-400">
                    {silentMode ? 'Escucha y reconstruye (Modo Silencioso)' : 'Escucha y repite (Shadowing)'}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakEnglish(bundle.voicePhrase.sentence, accent, speechSpeed)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 min-h-[36px]"
                  >
                    <Volume2 className="w-4 h-4 text-sky-500" />
                    <span>Escuchar frase</span>
                  </button>
                </div>

                {!silentMode ? (
                  <>
                    <p className="text-lg font-semibold text-slate-900 dark:text-white leading-relaxed">
                      “{bundle.voicePhrase.sentence}”
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {bundle.voicePhrase.translationEs} · Consejo: {bundle.voicePhrase.tipEs}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      {!isRecording ? (
                        <button
                          type="button"
                          disabled={evaluatingAudio}
                          onClick={startRecording}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[44px]"
                        >
                          <Mic className="w-4 h-4" />
                          <span>Grabar mi voz</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={stopRecording}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold min-h-[44px]"
                        >
                          <Square className="w-4 h-4 fill-current" />
                          <span>Detener y evaluar</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          onDeferVoice(
                            bundle.voicePhrase.sentence,
                            bundle.voicePhrase.translationEs,
                            bundle.voicePhrase.tipEs
                          );
                          setVoiceDeferred(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 min-h-[44px]"
                      >
                        <Clock className="w-4 h-4" />
                        <span>Practicar voz después</span>
                      </button>
                    </div>

                    {evaluatingAudio && (
                      <p className="text-xs text-sky-600 dark:text-sky-400 flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" /> Analizando tu pronunciación...
                      </p>
                    )}

                    {voiceDeferred && (
                      <p className="text-xs text-amber-600 dark:text-amber-400">
                        Guardado en Pendientes de voz. Puedes continuar al siguiente bloque.
                      </p>
                    )}

                    {audioEval && (
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          Puntaje general: {audioEval.overallScore}/100 · Pronunciación {audioEval.pronunciationScore} · Fluidez {audioEval.fluencyScore}
                        </p>
                        <p className="text-slate-600 dark:text-slate-300">{audioEval.summaryEs}</p>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs text-amber-700 dark:text-amber-400">
                      <MicOff className="w-4 h-4" />
                      <span>Escucha el audio y ordena las palabras en inglés (sin micrófono).</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Significado: {bundle.voicePhrase.translationEs}
                    </p>

                    <div className="min-h-[52px] p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex flex-wrap gap-2">
                      {selectedWordIndices.length === 0 ? (
                        <span className="text-xs text-slate-400">Toca las palabras de abajo en orden...</span>
                      ) : (
                        selectedWordIndices.map((wIdx, pos) => (
                          <button
                            key={`${wIdx}-${pos}`}
                            type="button"
                            onClick={() =>
                              setSelectedWordIndices((prev) => prev.filter((_, i) => i !== pos))
                            }
                            className="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-medium"
                          >
                            {bundle.voicePhrase.scrambledWords[wIdx]}
                          </button>
                        ))
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {bundle.voicePhrase.scrambledWords.map((word, idx) => {
                        const used = selectedWordIndices.includes(idx);
                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={used}
                            onClick={() => setSelectedWordIndices((prev) => [...prev, idx])}
                            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 disabled:opacity-30 min-h-[36px]"
                          >
                            {word}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={checkSilentSentence}
                        className="px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-semibold min-h-[40px]"
                      >
                        Comprobar orden
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedWordIndices([]);
                          setSilentChecked(null);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 min-h-[40px]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Limpiar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeferVoice(
                            bundle.voicePhrase.sentence,
                            bundle.voicePhrase.translationEs,
                            bundle.voicePhrase.tipEs
                          );
                          setVoiceDeferred(true);
                        }}
                        className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline ml-auto"
                      >
                        Guardar para voz después
                      </button>
                    </div>

                    {silentChecked !== null && (
                      <p className={`text-xs font-medium ${silentChecked ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        {silentChecked
                          ? '¡Exacto! Frase reconstruida correctamente.'
                          : `Frase correcta: "${bundle.voicePhrase.sentence}"`}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[44px]"
                >
                  Continuar a Micro-escritura
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: MICRO-WRITING */}
          {!loading && bundle && step === 3 && (
            <div className="space-y-4">
              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  {bundle.microWriting.titleEs}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {bundle.microWriting.scenarioEs}
                </p>
                <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
                  <span className="font-semibold">Expresiones sugeridas: </span>
                  {bundle.microWriting.usefulChunks.map((c, idx) => (
                    <span key={idx} className="mr-3">
                      <strong className="text-slate-800 dark:text-slate-200">{c.en}</strong> ({c.es})
                    </span>
                  ))}
                </div>

                <textarea
                  rows={4}
                  disabled={Boolean(writingEval)}
                  value={writingText}
                  onChange={(e) => setWritingText(e.target.value)}
                  placeholder="Escribe tu mensaje en inglés (20 - 45 palabras)..."
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                />

                {writingEval && (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5 text-sm">
                    <p className="font-semibold text-sky-700 dark:text-sky-400">
                      Puntaje: {writingEval.score}/100
                    </p>
                    <div>
                      <p className="text-xs text-slate-500">Versión corregida natural:</p>
                      <p className="text-slate-900 dark:text-slate-100">{writingEval.correctedVersion}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Alternativa más nativa:</p>
                      <p className="text-emerald-700 dark:text-emerald-400">{writingEval.nativeAlternative}</p>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {writingEval.overallFeedbackEs}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3">
                {!writingEval ? (
                  <button
                    type="button"
                    disabled={gradingWriting || !writingText.trim()}
                    onClick={handleGradeWriting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[44px] disabled:opacity-50"
                  >
                    {gradingWriting && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Evaluar redacción</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={finishSession}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold min-h-[44px]"
                  >
                    Finalizar sesión rápida
                  </button>
                )}
              </div>
            </div>
          )}

          {/* STEP 4: COMPLETED */}
          {step === 4 && (
            <div className="py-8 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <h3 className="text-xl font-bold font-display text-slate-900 dark:text-white">
                ¡Sesión rápida completada!
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                Tu racha diaria fue actualizada y cualquier corrección clave quedó guardada en tu
                sección de Repaso.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[44px]"
              >
                Volver al progreso
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
