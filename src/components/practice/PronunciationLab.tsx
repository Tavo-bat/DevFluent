import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Loader2,
  Mic,
  MicOff,
  RefreshCw,
  Square,
  Volume2,
} from 'lucide-react';
import { aiApi } from '../../services/api';
import { blobToBase64, getSupportedAudioMimeType, speakEnglish } from '../../services/speech';
import type {
  AccentPreference,
  CEFRLevel,
  ContextMode,
  ErrorCategory,
  PendingVoiceItem,
  PronunciationEvaluation,
  PronunciationPhrase,
  SpeechSpeed,
} from '../../types';

interface PronunciationLabProps {
  level: CEFRLevel;
  contextMode: ContextMode;
  silentMode: boolean;
  accent: AccentPreference;
  speechSpeed: SpeechSpeed;
  recentPrompts: string[];
  queuedItem: PendingVoiceItem | null;
  onClearQueuedItem: () => void;
  onChangeAccent: (accent: AccentPreference) => void;
  onChangeSpeed: (speed: SpeechSpeed) => void;
  onDeferVoice: (item: Omit<PendingVoiceItem, 'id' | 'addedAt'>) => void;
  onRemoveFromVoiceQueue: (id: string) => void;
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

const pronunciationCache = new Map<string, PronunciationPhrase[]>();

export const PronunciationLab: React.FC<PronunciationLabProps> = ({
  level,
  contextMode,
  silentMode,
  accent,
  speechSpeed,
  recentPrompts,
  queuedItem,
  onClearQueuedItem,
  onChangeAccent,
  onChangeSpeed,
  onDeferVoice,
  onRemoveFromVoiceQueue,
  onLogErrors,
  onSessionComplete,
}) => {
  const [phrases, setPhrases] = useState<PronunciationPhrase[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<PronunciationEvaluation | null>(null);
  const [deferredNotice, setDeferredNotice] = useState(false);

  // Silent mode dictation state
  const [dictationInput, setDictationInput] = useState('');
  const [dictationChecked, setDictationChecked] = useState<boolean | null>(null);
  const [revealInSilent, setRevealInSilent] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const cacheKey = `${level}:${contextMode}`;

  const fetchPhrases = async (forceRefresh = true) => {
    if (!forceRefresh && pronunciationCache.has(cacheKey)) {
      setPhrases(pronunciationCache.get(cacheKey)!);
      setCurrentIdx(0);
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    setEvaluation(null);
    setRecordedUrl(null);
    setDeferredNotice(false);
    setDictationInput('');
    setDictationChecked(null);
    setRevealInSilent(false);
    try {
      const data = await aiApi.generatePronunciationPhrases({
        level,
        contextMode,
        recentPrompts,
      });
      const list = data.phrases || [];
      if (list.length > 0) {
        pronunciationCache.set(cacheKey, list);
      }
      setPhrases(list);
      setCurrentIdx(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron generar frases de pronunciación.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (queuedItem) {
      setPhrases([
        {
          id: queuedItem.id,
          sentence: queuedItem.sentence,
          translationEs: queuedItem.translationEs,
          contextTagEs: queuedItem.contextTagEs,
          tipEs: queuedItem.tipEs || 'Enfócate en ritmo natural y enlace entre palabras.',
          focusWords: [],
        },
      ]);
      setCurrentIdx(0);
      setEvaluation(null);
      setRecordedUrl(null);
      setDeferredNotice(false);
      setLoading(false);
      return;
    }
    fetchPhrases(false);
  }, [level, contextMode, queuedItem?.id]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    };
  }, [recordedUrl]);

  const currentPhrase = phrases[currentIdx];

  const resetPhraseState = () => {
    setEvaluation(null);
    setDeferredNotice(false);
    setDictationInput('');
    setDictationChecked(null);
    setRevealInSilent(false);
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
    }
  };

  const startRecording = async () => {
    if (!currentPhrase) return;
    setError(null);
    setEvaluation(null);
    setDeferredNotice(false);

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
        if (timerRef.current) window.clearInterval(timerRef.current);

        const blob = new Blob(chunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setRecordedUrl(url);
        setEvaluating(true);

        try {
          const base64 = await blobToBase64(blob);
          const result = await aiApi.evaluatePronunciation({
            audioBase64: base64,
            mimeType,
            targetSentence: currentPhrase.sentence,
            level,
            accent,
          });
          const safeEval: PronunciationEvaluation = {
            ...result,
            strengthsEs: Array.isArray(result?.strengthsEs) ? result.strengthsEs : [],
            unclearWords: Array.isArray(result?.unclearWords) ? result.unclearWords : [],
          };
          setEvaluation(safeEval);
          onSessionComplete([currentPhrase.sentence]);

          if (queuedItem && queuedItem.id === currentPhrase.id) {
            onRemoveFromVoiceQueue(queuedItem.id);
            onClearQueuedItem();
          }

          if (safeEval.unclearWords.length > 0) {
            onLogErrors(
              safeEval.unclearWords.map((w) => ({
                category: 'pronunciation',
                original: w.word,
                correction: `${w.word} (${w.phoneticGuide})`,
                explanationEs: `${w.issueEs} ${w.howToFixEs}`,
                sourceModule: 'Pronunciación',
              }))
            );
          }
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Error al analizar tu audio.');
        } finally {
          setEvaluating(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setError(
        'No se pudo acceder al micrófono. Revisa los permisos del navegador o activa el Modo Silencioso.'
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    if (timerRef.current) window.clearInterval(timerRef.current);
  };

  const handleDefer = () => {
    if (!currentPhrase) return;
    onDeferVoice({
      sentence: currentPhrase.sentence,
      translationEs: currentPhrase.translationEs,
      contextTagEs: currentPhrase.contextTagEs,
      tipEs: currentPhrase.tipEs,
      level,
    });
    setDeferredNotice(true);
  };

  const checkSilentDictation = () => {
    if (!currentPhrase) return;
    const clean = (s: string) =>
      s
        .toLowerCase()
        .replace(/[.,!?;:'"’]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    const ok = clean(dictationInput) === clean(currentPhrase.sentence);
    setDictationChecked(ok);
    setRevealInSilent(true);
    onSessionComplete([currentPhrase.sentence]);
  };

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Audio Controls Bar */}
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
                onClick={() => onChangeAccent(opt.id)}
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
                onClick={() => onChangeSpeed(opt.id)}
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
          onClick={() => {
            if (queuedItem) onClearQueuedItem();
            fetchPhrases();
          }}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[38px] md:min-h-[40px] whitespace-nowrap"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Nuevas frases</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300 space-y-3">
          <p className="leading-relaxed">{error}</p>
          {phrases.length === 0 && (
            <button
              type="button"
              onClick={() => fetchPhrases(true)}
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

      {!loading && currentPhrase && (
        <div className="space-y-6">
          {/* Phrase Card */}
          <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>
                {queuedItem ? 'Desde Pendientes de voz' : `Frase ${currentIdx + 1} de ${phrases.length}`} ·{' '}
                {currentPhrase.contextTagEs} · Nivel {level}
              </span>
              {phrases.length > 1 && (
                <div className="flex items-center gap-1">
                  {phrases.map((p, i) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setCurrentIdx(i);
                        resetPhraseState();
                      }}
                      className={`px-2.5 py-1 rounded-lg font-mono text-xs min-h-[30px] ${
                        i === currentIdx
                          ? 'bg-sky-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {!silentMode || revealInSilent ? (
              <div className="space-y-2">
                <p className="text-xl sm:text-2xl font-bold font-display text-slate-900 dark:text-white leading-snug">
                  “{currentPhrase.sentence}”
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {currentPhrase.translationEs}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium text-amber-700 dark:text-amber-400">
                  <MicOff className="w-4 h-4" />
                  <span>Modo Silencioso: escucha el audio y escribe lo que oyes.</span>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Significado de apoyo: {currentPhrase.translationEs}
                </p>
              </div>
            )}

            {/* Playback & Voice Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => speakEnglish(currentPhrase.sentence, accent, speechSpeed)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-semibold hover:opacity-90 min-h-[46px] whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" />
                <span>Escuchar modelo</span>
              </button>

              {!silentMode && (
                <>
                  {!isRecording ? (
                    <button
                      type="button"
                      disabled={evaluating}
                      onClick={startRecording}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[46px] whitespace-nowrap disabled:opacity-50"
                    >
                      <Mic className="w-4 h-4" />
                      <span>Grabar y evaluar</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopRecording}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold min-h-[46px] whitespace-nowrap"
                    >
                      <Square className="w-4 h-4 fill-current" />
                      <span className="font-mono tabular-nums">
                        Detener ({recordSeconds}s)
                      </span>
                    </button>
                  )}
                </>
              )}

              <button
                type="button"
                onClick={handleDefer}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 min-h-[46px] whitespace-nowrap"
              >
                <Clock className="w-4 h-4" />
                <span>Practicar voz después</span>
              </button>
            </div>

            {deferredNotice && (
              <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
                Guardado en Pendientes de voz para cuando puedas practicar.
              </p>
            )}

            {/* Silent Mode Dictation Input */}
            {silentMode && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <textarea
                  rows={2}
                  value={dictationInput}
                  onChange={(e) => setDictationInput(e.target.value)}
                  placeholder="Escribe aquí la frase en inglés que escuchaste..."
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={!dictationInput.trim()}
                    onClick={checkSilentDictation}
                    className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[44px] disabled:opacity-50"
                  >
                    Comprobar dictado
                  </button>
                  {!revealInSilent && (
                    <button
                      type="button"
                      onClick={() => setRevealInSilent(true)}
                      className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 min-h-[36px]"
                    >
                      Mostrar texto
                    </button>
                  )}
                </div>
                {dictationChecked !== null && (
                  <p
                    className={`text-sm font-medium ${
                      dictationChecked
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {dictationChecked
                      ? '¡Excelente oído! Coincidencia exacta.'
                      : 'Revisa las pequeñas diferencias con la frase revelada arriba y vuelve a escucharla.'}
                  </p>
                )}
              </div>
            )}

            {/* User Recording Preview */}
            {recordedUrl && !isRecording && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                <p className="text-xs text-slate-500 dark:text-slate-400">Tu grabación:</p>
                <audio controls src={recordedUrl} className="w-full max-w-md h-10" />
              </div>
            )}

            {/* Phonetic Focus Words & Tip */}
            {(!silentMode || revealInSilent) && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  <strong>Entonación y ritmo:</strong> {currentPhrase.tipEs}
                </p>
                {Array.isArray(currentPhrase.focusWords) && currentPhrase.focusWords.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {currentPhrase.focusWords.map((fw, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => speakEnglish(fw.word, accent, 'slow')}
                        className="text-left p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-sky-500/60 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-900 dark:text-white">
                            {fw.word}
                          </span>
                          <span className="text-xs font-mono text-sky-600 dark:text-sky-400">
                            {fw.phoneticHint}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {fw.noteEs}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Evaluating Spinner */}
          {evaluating && (
            <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-8 flex flex-col items-center gap-3 text-center">
              <Loader2 className="w-6 h-6 animate-spin text-sky-500" />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Analizando tu pronunciación...
              </p>
            </div>
          )}

          {/* Multimodal Audio Evaluation Result */}
          {evaluation && (
            <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold font-display text-slate-900 dark:text-white">
                    Diagnóstico fonético de tu grabación
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Transcripción escuchada: “{evaluation.heardTranscript}”
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center shrink-0">
                  <div>
                    <p className="text-[11px] text-slate-500">Pronunciación</p>
                    <p className="text-lg font-bold font-mono tabular-nums text-sky-600 dark:text-sky-400">
                      {evaluation.pronunciationScore}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Entonación</p>
                    <p className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                      {evaluation.intonationScore}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Fluidez</p>
                    <p className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                      {evaluation.fluencyScore}
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {evaluation.summaryEs}
              </p>

              {Array.isArray(evaluation.strengthsEs) && evaluation.strengthsEs.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    Lo que sonó natural
                  </p>
                  <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
                    {evaluation.strengthsEs.map((s, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {Array.isArray(evaluation.unclearWords) && evaluation.unclearWords.length > 0 && (
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                    Palabras a ajustar (cómo corregir la articulación)
                  </p>
                  <div className="space-y-2.5">
                    {evaluation.unclearWords.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-900 dark:text-white">
                              {item.word}
                            </span>
                            <span className="text-xs font-mono text-sky-600 dark:text-sky-400">
                              {item.phoneticGuide}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => speakEnglish(item.word, accent, 'slow')}
                            className="inline-flex items-center gap-1 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline min-h-[32px]"
                          >
                            <Volume2 className="w-3.5 h-3.5" /> Escuchar
                          </button>
                        </div>
                        <p className="text-xs text-rose-600 dark:text-rose-400">
                          Qué sonó poco claro: {item.issueEs}
                        </p>
                        <p className="text-xs text-slate-700 dark:text-slate-300">
                          Cómo corregirlo: {item.howToFixEs}
                        </p>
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
