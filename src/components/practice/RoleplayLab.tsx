import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  HelpCircle,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Square,
  Volume2,
} from 'lucide-react';
import { ROLEPLAY_SCENARIOS } from '../../data/curriculum';
import { aiApi } from '../../services/api';
import { blobToBase64, getSupportedAudioMimeType, speakEnglish } from '../../services/speech';
import type {
  AccentPreference,
  CEFRLevel,
  ContextMode,
  ErrorCategory,
  PendingVoiceItem,
  RoleplayMessage,
  RoleplayScenario,
  RoleplaySummary,
  SpeechSpeed,
} from '../../types';

interface RoleplayLabProps {
  level: CEFRLevel;
  contextMode: ContextMode;
  silentMode: boolean;
  accent: AccentPreference;
  speechSpeed: SpeechSpeed;
  autoPlayAudio: boolean;
  onLogErrors: (
    entries: Array<{
      category: ErrorCategory;
      original: string;
      correction: string;
      explanationEs: string;
      sourceModule: string;
    }>
  ) => void;
  onDeferVoice: (item: Omit<PendingVoiceItem, 'id' | 'addedAt'>) => void;
  onSessionComplete: (prompts: string[]) => void;
}

const MAX_TURNS = 5;

export const RoleplayLab: React.FC<RoleplayLabProps> = ({
  level,
  contextMode,
  silentMode,
  accent,
  speechSpeed,
  autoPlayAudio,
  onLogErrors,
  onDeferVoice,
  onSessionComplete,
}) => {
  const [activeScenario, setActiveScenario] = useState<RoleplayScenario | null>(null);
  const [customTitle, setCustomTitle] = useState('');
  const [aiRoleEs, setAiRoleEs] = useState('');
  const [goalEs, setGoalEs] = useState('');
  const [messages, setMessages] = useState<RoleplayMessage[]>([]);
  const [vocabHints, setVocabHints] = useState<Array<{ en: string; es: string }>>([]);
  const [showHints, setShowHints] = useState(false);
  const [turnCount, setTurnCount] = useState(0);

  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [summarizing, setSummarizing] = useState(false);
  const [summary, setSummary] = useState<RoleplaySummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deferredMsg, setDeferredMsg] = useState(false);

  // Voice recording for turn
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, summary]);

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const filteredScenarios = ROLEPLAY_SCENARIOS.filter((s) =>
    contextMode === 'mixed' ? true : s.context === contextMode || s.context === 'mixed'
  );

  const startScenario = async (scenario: RoleplayScenario) => {
    setActiveScenario(scenario);
    setLoading(true);
    setError(null);
    setMessages([]);
    setSummary(null);
    setTurnCount(0);
    setShowHints(false);
    setDeferredMsg(false);
    try {
      const res = await aiApi.startRoleplay({
        level,
        contextMode,
        scenarioTitle: scenario.titleEs,
        scenarioBrief: scenario.briefEs,
      });
      if (!res?.openingMessageEn || typeof res.openingMessageEn !== 'string') {
        throw new Error('No se pudo iniciar la conversación. Intenta de nuevo en unos segundos.');
      }
      setAiRoleEs(res.aiRoleEs || 'Interlocutor');
      setGoalEs(res.goalEs || '');
      setVocabHints(Array.isArray(res.vocabHint) ? res.vocabHint : []);
      setMessages([{ id: 'ai-0', role: 'ai', text: res.openingMessageEn }]);
      if (autoPlayAudio) {
        speakEnglish(res.openingMessageEn, accent, speechSpeed);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar la conversación.');
      setActiveScenario(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchFinalSummary = async (finalHistory: RoleplayMessage[], scenarioTitle: string) => {
    setSummarizing(true);
    try {
      const res = await aiApi.summarizeRoleplay({
        level,
        scenarioTitle,
        history: finalHistory.map((m) => ({ role: m.role, text: m.text })),
      });
      const safeSummary: RoleplaySummary = {
        fluencyScore: typeof res.fluencyScore === 'number' ? res.fluencyScore : 0,
        summaryEs: res.summaryEs || 'Resumen completado.',
        strengthsEs: Array.isArray(res.strengthsEs) ? res.strengthsEs : [],
        keyCorrections: Array.isArray(res.keyCorrections) ? res.keyCorrections : [],
        nativeUpgrades: Array.isArray(res.nativeUpgrades) ? res.nativeUpgrades : [],
      };
      setSummary(safeSummary);
      onSessionComplete([scenarioTitle]);

      if (safeSummary.keyCorrections.length > 0) {
        onLogErrors(
          safeSummary.keyCorrections.map((c) => ({
            category: (c.category as ErrorCategory) || 'grammar',
            original: c.original || '',
            correction: c.correction || '',
            explanationEs: c.explanationEs || '',
            sourceModule: `Conversación: ${scenarioTitle}`,
          }))
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo generar el resumen final.');
    } finally {
      setSummarizing(false);
    }
  };

  const sendTurn = async (payload: { text?: string; audioBase64?: string; mimeType?: string }) => {
    if (!activeScenario || loading || turnCount >= MAX_TURNS) return;
    const nextTurn = turnCount + 1;
    setLoading(true);
    setError(null);
    setShowHints(false);

    try {
      const res = await aiApi.sendRoleplayTurn({
        level,
        contextMode,
        scenarioTitle: activeScenario.titleEs,
        aiRoleEs,
        history: messages.map((m) => ({ role: m.role, text: m.text })),
        userText: payload.text,
        audioBase64: payload.audioBase64,
        mimeType: payload.mimeType,
        turnNumber: nextTurn,
        maxTurns: MAX_TURNS,
      });

      if (!res?.aiReply || typeof res.aiReply !== 'string') {
        throw new Error('No se recibió una respuesta válida. Intenta de nuevo en unos segundos.');
      }

      const userMsg: RoleplayMessage = {
        id: `user-${nextTurn}`,
        role: 'user',
        text: res.userTranscript || payload.text || '(audio)',
        microFeedbackEs: res.microFeedbackEs,
      };
      const aiMsg: RoleplayMessage = {
        id: `ai-${nextTurn}`,
        role: 'ai',
        text: res.aiReply,
      };

      const updatedHistory = [...messages, userMsg, aiMsg];
      setMessages(updatedHistory);
      setTurnCount(nextTurn);
      setVocabHints(Array.isArray(res.nextVocabHint) ? res.nextVocabHint : []);
      setInputText('');

      if (autoPlayAudio) {
        speakEnglish(res.aiReply, accent, speechSpeed);
      }

      if (nextTurn >= MAX_TURNS) {
        await fetchFinalSummary(updatedHistory, activeScenario.titleEs);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al procesar tu turno.');
    } finally {
      setLoading(false);
    }
  };

  const startVoiceReply = async () => {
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
        const base64 = await blobToBase64(blob);
        await sendTurn({ audioBase64: base64, mimeType });
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setError('No se pudo acceder al micrófono. Puedes escribir tu respuesta o activar el Modo Silencioso.');
    }
  };

  const stopVoiceReply = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const resetRoleplay = () => {
    setActiveScenario(null);
    setMessages([]);
    setSummary(null);
    setTurnCount(0);
    setError(null);
  };

  // SCENARIO SELECTION SCREEN
  if (!activeScenario) {
    return (
      <div className="space-y-4 md:space-y-6">
        <div className="hidden md:block pb-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-semibold font-display text-slate-900 dark:text-white">
            Conversaciones breves
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Practica diálogos realistas con audio, pistas de vocabulario y resumen al finalizar.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredScenarios.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => startScenario(sc)}
              className="text-left p-5 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 hover:border-sky-500/70 transition-all space-y-2"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium text-sky-600 dark:text-sky-400">{sc.settingLabel}</span>
                <span className="font-mono">Nivel {sc.minLevel}+</span>
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                {sc.titleEs}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {sc.briefEs}
              </p>
            </button>
          ))}
        </div>

        {/* Custom Scenario Box */}
        <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            ¿Quieres simular una situación propia?
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="Ej. Explicar a un cliente por qué se retrasó el deploy del backend..."
              className="flex-1 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
            />
            <button
              type="button"
              disabled={!customTitle.trim()}
              onClick={() =>
                startScenario({
                  id: `custom-${Date.now()}`,
                  titleEs: customTitle.trim(),
                  briefEs: customTitle.trim(),
                  context: contextMode,
                  minLevel: level,
                  settingLabel: 'Personalizado',
                })
              }
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[44px] whitespace-nowrap disabled:opacity-50"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Iniciar conversación</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ACTIVE CONVERSATION VIEW
  const lastAiMsg = [...messages].reverse().find((m) => m.role === 'ai');

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-sky-600 dark:text-sky-400">
              Turno {Math.min(turnCount, MAX_TURNS)}/{MAX_TURNS}
            </span>
            <span aria-hidden="true">·</span>
            <span>{aiRoleEs || '...'}</span>
          </div>
          <h3 className="text-base font-bold font-display text-slate-900 dark:text-white">
            {activeScenario.titleEs}
          </h3>
          {goalEs && (
            <p className="text-xs text-slate-600 dark:text-slate-400">Objetivo: {goalEs}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {turnCount > 0 && !summary && !summarizing && (
            <button
              type="button"
              onClick={() => fetchFinalSummary(messages, activeScenario.titleEs)}
              className="px-3.5 py-2 rounded-xl border border-sky-500/60 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40 min-h-[38px] whitespace-nowrap"
            >
              Finalizar y evaluar
            </button>
          )}
          <button
            type="button"
            onClick={resetRoleplay}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[38px] whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Cambiar escenario</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Dialogue Thread */}
      <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-4 min-h-[260px]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800/90 text-slate-900 dark:text-slate-100'
              }`}
            >
              <p>{msg.text}</p>
              {msg.role === 'ai' && (
                <button
                  type="button"
                  onClick={() => speakEnglish(msg.text, accent, speechSpeed)}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Escuchar de nuevo
                </button>
              )}
            </div>
            {msg.microFeedbackEs && (
              <p className="mt-1 px-2 text-xs text-slate-500 dark:text-slate-400 max-w-[85%] text-right">
                {msg.microFeedbackEs}
              </p>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin text-sky-500" />
            <span>Esperando respuesta en inglés...</span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input Area (while active) */}
      {!summary && !summarizing && turnCount < MAX_TURNS && (
        <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          {/* Optional Vocab Hint & Voice Defer */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            {vocabHints.length > 0 && (
              <button
                type="button"
                onClick={() => setShowHints((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline min-h-[34px]"
              >
                <HelpCircle className="w-4 h-4" />
                <span>{showHints ? 'Ocultar pista de vocabulario' : 'Necesito una pista de vocabulario'}</span>
              </button>
            )}

            {lastAiMsg && (
              <button
                type="button"
                onClick={() => {
                  onDeferVoice({
                    sentence: lastAiMsg.text,
                    translationEs: `Roleplay: ${activeScenario.titleEs}`,
                    contextTagEs: activeScenario.settingLabel,
                    tipEs: 'Practica responder en voz alta a esta intervención.',
                    level,
                  });
                  setDeferredMsg(true);
                }}
                className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 min-h-[34px]"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Practicar voz después</span>
              </button>
            )}
          </div>

          {deferredMsg && (
            <p className="text-xs text-amber-600 dark:text-amber-400">
              Guardado en Pendientes de voz.
            </p>
          )}

          {showHints && vocabHints.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {vocabHints.map((h, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setInputText((prev) => (prev ? `${prev} ${h.en}` : h.en))}
                  className="text-left p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-sky-500/60"
                >
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">{h.en}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{h.es}</p>
                </button>
              ))}
            </div>
          )}

          {silentMode && (
            <p className="text-xs text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
              <MicOff className="w-3.5 h-3.5" />
              <span>Modo Silencioso activo: responde escribiendo en inglés.</span>
            </p>
          )}

          <div className="flex items-end gap-2">
            {!silentMode && (
              <button
                type="button"
                disabled={loading}
                onClick={isRecording ? stopVoiceReply : startVoiceReply}
                aria-label={isRecording ? 'Detener grabación' : 'Responder hablando'}
                className={`inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[46px] rounded-xl font-semibold text-xs shrink-0 transition-colors ${
                  isRecording
                    ? 'bg-rose-600 hover:bg-rose-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100'
                }`}
              >
                {isRecording ? (
                  <>
                    <Square className="w-4 h-4 fill-current" />
                    <span>Enviar voz</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4 text-sky-500" />
                    <span className="hidden sm:inline">Hablar</span>
                  </>
                )}
              </button>
            )}

            <input
              type="text"
              disabled={loading || isRecording}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && inputText.trim()) {
                  sendTurn({ text: inputText.trim() });
                }
              }}
              placeholder="Escribe tu respuesta en inglés..."
              className="flex-1 min-h-[46px] rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
            />

            <button
              type="button"
              disabled={loading || !inputText.trim() || isRecording}
              onClick={() => sendTurn({ text: inputText.trim() })}
              aria-label="Enviar respuesta"
              className="inline-flex items-center justify-center min-w-[46px] min-h-[46px] rounded-xl bg-sky-600 hover:bg-sky-500 text-white disabled:opacity-40 shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Summarizing Indicator */}
      {summarizing && (
        <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-8 flex flex-col items-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-sky-500" />
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Preparando tu resumen...
          </p>
        </div>
      )}

      {/* Final Summary Card */}
      {summary && (
        <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold font-display text-slate-900 dark:text-white">
                Resumen de la conversación
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                {summary.summaryEs}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-[11px] text-slate-500">Fluidez</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-sky-600 dark:text-sky-400">
                {summary.fluencyScore}/100
              </p>
            </div>
          </div>

          {summary.strengthsEs.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Puntos fuertes
              </p>
              <ul className="space-y-1 text-sm text-slate-700 dark:text-slate-300">
                {summary.strengthsEs.map((s, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {summary.keyCorrections.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                Correcciones clave
              </p>
              {summary.keyCorrections.map((c, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1"
                >
                  <p>
                    <span className="line-through text-rose-600 dark:text-rose-400">{c.original}</span>{' '}
                    →{' '}
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      {c.correction}
                    </span>
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">{c.explanationEs}</p>
                </div>
              ))}
            </div>
          )}

          {summary.nativeUpgrades.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                Cómo sonar aún más natural
              </p>
              {summary.nativeUpgrades.map((u, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs space-y-1"
                >
                  <p className="text-slate-500">Dijiste: “{u.original}”</p>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    Nivel nativo: “{u.upgrade}”
                  </p>
                  <p className="text-slate-600 dark:text-slate-400">{u.noteEs}</p>
                </div>
              ))}
            </div>
          )}

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={resetRoleplay}
              className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[44px]"
            >
              Elegir otro escenario
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
