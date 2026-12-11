import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookmarkPlus,
  BookOpen,
  Check,
  Clock,
  Loader2,
  Mic,
  RefreshCw,
  Search,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { aiApi } from '../services/api';
import {
  clearDictionaryHistory,
  getCachedDictionaryEntry,
  getDictionaryHistory,
  saveCachedDictionaryEntry,
  type DictionaryHistoryItem,
} from '../services/dictionaryCache';
import { speakEnglish, stopSpeaking } from '../services/speech';
import type {
  AccentPreference,
  CEFRLevel,
  ContextMode,
  DictionaryEntry,
  DictionaryFocus,
  DictionaryRegister,
  SpeechSpeed,
} from '../types';

interface DictionaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string | null;
  onConsumeInitialQuery?: () => void;
  userLevel: CEFRLevel;
  contextMode: ContextMode;
  accent: AccentPreference;
  speechSpeed: SpeechSpeed;
  savedFlashcardFronts: string[];
  queuedVoiceSentences: string[];
  onAddFlashcard: (card: {
    front: string;
    back: string;
    example: string;
    level: CEFRLevel;
    contextTag: string;
  }) => void;
  onDeferVoice: (item: {
    sentence: string;
    translationEs: string;
    contextTagEs: string;
    tipEs?: string;
    level: CEFRLevel;
  }) => void;
}

const QUICK_EXAMPLES = ['actually', 'suggest', 'trade-off', 'darse cuenta'];

const REGISTER_LABELS: Record<DictionaryRegister, string> = {
  cotidiano: 'Cotidiano',
  tech: 'Tech',
  formal: 'Formal',
  informal: 'Informal',
};

function mapContextToFocus(contextMode: ContextMode): DictionaryFocus {
  if (contextMode === 'tech') return 'tech';
  if (contextMode === 'everyday') return 'daily';
  return 'mixed';
}

function normalizeCompare(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, ' ');
}

function extractSearchableRelatedTerm(rawTerm: string, currentTerm: string): string {
  if (/\s+vs\.?\s+/i.test(rawTerm)) {
    const parts = rawTerm
      .split(/\s+vs\.?\s+/i)
      .map((p) => p.trim())
      .filter(Boolean);
    const currentNorm = normalizeCompare(currentTerm);
    const other = parts.find((p) => normalizeCompare(p) !== currentNorm);
    return other || parts[0] || rawTerm;
  }
  return rawTerm.trim();
}

export const DictionaryModal: React.FC<DictionaryModalProps> = ({
  isOpen,
  onClose,
  initialQuery,
  onConsumeInitialQuery,
  userLevel,
  contextMode,
  accent,
  speechSpeed,
  savedFlashcardFronts,
  queuedVoiceSentences,
  onAddFlashcard,
  onDeferVoice,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);

  const [queryInput, setQueryInput] = useState('');
  const [lastSubmittedQuery, setLastSubmittedQuery] = useState('');
  const [entry, setEntry] = useState<DictionaryEntry | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [history, setHistory] = useState<DictionaryHistoryItem[]>([]);
  const [justSavedVoice, setJustSavedVoice] = useState(false);

  const refreshHistory = useCallback(() => {
    setHistory(getDictionaryHistory(12));
  }, []);

  useEffect(() => {
    if (!isOpen) {
      stopSpeaking();
      return;
    }
    refreshHistory();
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isOpen, refreshHistory]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const savedFlashcardSet = useMemo(
    () => new Set(savedFlashcardFronts.map(normalizeCompare)),
    [savedFlashcardFronts]
  );

  const queuedVoiceSet = useMemo(
    () => new Set(queuedVoiceSentences.map(normalizeCompare)),
    [queuedVoiceSentences]
  );

  const runSearch = useCallback(
    async (rawQuery: string, options?: { skipCache?: boolean }) => {
      const cleaned = rawQuery.trim();
      if (!cleaned) return;

      stopSpeaking();
      setQueryInput(cleaned);
      setLastSubmittedQuery(cleaned);
      setErrorMsg(null);
      setJustSavedVoice(false);

      if (!options?.skipCache) {
        const cached = getCachedDictionaryEntry(cleaned);
        if (cached) {
          setEntry(cached);
          refreshHistory();
          scrollBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
      }

      setLoading(true);
      try {
        const res = await aiApi.lookupDictionary({
          query: cleaned,
          userLevel,
          focus: mapContextToFocus(contextMode),
        });
        const normalizedEntry: DictionaryEntry = {
          term: res.term,
          detectedLang: res.detectedLang,
          partOfSpeech: res.partOfSpeech,
          cefrLevel: res.cefrLevel,
          ipa: res.ipa,
          pronunciationTip: res.pronunciationTip,
          falseFriendAlert: res.falseFriendAlert ?? null,
          usagePattern: res.usagePattern ?? null,
          forms: res.forms ?? null,
          senses: Array.isArray(res.senses) ? res.senses : [],
          examples: res.examples,
          collocations: Array.isArray(res.collocations) ? res.collocations : [],
          wordFamily: Array.isArray(res.wordFamily) ? res.wordFamily : [],
          related: Array.isArray(res.related) ? res.related : [],
        };
        saveCachedDictionaryEntry(cleaned, normalizedEntry);
        setEntry(normalizedEntry);
        refreshHistory();
        scrollBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'No se pudo consultar el diccionario en este momento.'
        );
      } finally {
        setLoading(false);
      }
    },
    [contextMode, refreshHistory, userLevel]
  );

  useEffect(() => {
    if (isOpen && initialQuery && initialQuery.trim()) {
      const target = initialQuery.trim();
      onConsumeInitialQuery?.();
      void runSearch(target);
    }
  }, [initialQuery, isOpen, onConsumeInitialQuery, runSearch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runSearch(queryInput);
  };

  const handleClearInput = () => {
    setQueryInput('');
    setEntry(null);
    setErrorMsg(null);
    setJustSavedVoice(false);
    stopSpeaking();
    inputRef.current?.focus();
  };

  const handleClearHistory = () => {
    clearDictionaryHistory();
    setHistory([]);
  };

  if (!isOpen) return null;

  const primaryMeaning = entry?.senses[0]?.meaningEs || '';
  const primaryExample =
    entry?.examples?.everyday?.en || entry?.senses[0]?.exampleEn || '';
  const primaryExampleEs =
    entry?.examples?.everyday?.es || entry?.senses[0]?.exampleEs || '';

  const isAlreadyInSrs = entry
    ? savedFlashcardSet.has(normalizeCompare(entry.term))
    : false;
  const isAlreadyInVoiceQueue =
    justSavedVoice ||
    (primaryExample ? queuedVoiceSet.has(normalizeCompare(primaryExample)) : false);

  const handleSaveToReview = () => {
    if (!entry || isAlreadyInSrs) return;
    onAddFlashcard({
      front: entry.term,
      back: primaryMeaning || entry.partOfSpeech,
      example: primaryExample || entry.term,
      level: entry.cefrLevel,
      contextTag: 'Diccionario',
    });
  };

  const handleSaveForVoice = () => {
    if (!entry || !primaryExample || isAlreadyInVoiceQueue) return;
    onDeferVoice({
      sentence: primaryExample,
      translationEs: primaryExampleEs || primaryMeaning,
      contextTagEs: `Diccionario · ${entry.term}`,
      tipEs: entry.pronunciationTip || undefined,
      level: entry.cefrLevel,
    });
    setJustSavedVoice(true);
  };

  const showIdleView = !loading && !errorMsg && !entry;
  const showIpaDiff =
    entry &&
    entry.ipa.uk &&
    normalizeCompare(entry.ipa.us) !== normalizeCompare(entry.ipa.uk);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/70 backdrop-blur-xs sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dictionary-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-2xl h-[92dvh] sm:h-auto sm:max-h-[88vh] flex flex-col bg-white dark:bg-[#0f172a] border-t sm:border border-slate-200 dark:border-slate-800 rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden">
        {/* Sticky Top Header & Search Bar */}
        <div className="shrink-0 px-4 sm:px-6 pt-4 pb-3 border-b border-slate-200 dark:border-slate-800 space-y-3 bg-white dark:bg-[#0f172a]">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <BookOpen className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />
              <h2
                id="dictionary-modal-title"
                className="text-base sm:text-lg font-bold font-display text-slate-900 dark:text-white truncate"
              >
                Diccionario contextual
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar diccionario"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mr-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={queryInput}
                onChange={(e) => {
                  const next = e.target.value;
                  setQueryInput(next);
                  if (!next.trim()) {
                    setEntry(null);
                    setErrorMsg(null);
                  }
                }}
                placeholder="Busca en inglés o español (ej. actually, darse cuenta)..."
                maxLength={120}
                autoComplete="off"
                className="w-full pl-10 pr-10 py-2.5 min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
              />
              {queryInput && (
                <button
                  type="button"
                  onClick={handleClearInput}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="submit"
              disabled={loading || !queryInput.trim()}
              className="px-4 py-2.5 min-h-[44px] rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors shrink-0 whitespace-nowrap"
            >
              Buscar
            </button>
          </form>
        </div>

        {/* Scrollable Content */}
        <div
          ref={scrollBodyRef}
          className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-5"
        >
          {/* Idle state: Quick examples + Recent history */}
          {showIdleView && (
            <div className="space-y-6">
              <div className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Prueba rápida (EN ↔ ES)
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_EXAMPLES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => void runSearch(term)}
                      className="px-3.5 py-2 min-h-[40px] rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-sky-50 dark:hover:bg-sky-950/60 border border-slate-200 dark:border-slate-700 hover:border-sky-400 dark:hover:border-sky-600 text-sm font-medium text-slate-800 dark:text-slate-200 transition-colors"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              {history.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Búsquedas recientes</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleClearHistory}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 min-h-[32px] px-2 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Limpiar</span>
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-50/50 dark:bg-slate-900/40">
                    {history.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => void runSearch(item.query)}
                        className="w-full px-3.5 py-3 min-h-[48px] flex items-center justify-between gap-3 text-left hover:bg-slate-100/80 dark:hover:bg-slate-800/60 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                              {item.term}
                            </span>
                            {normalizeCompare(item.query) !== normalizeCompare(item.term) && (
                              <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                ({item.query})
                              </span>
                            )}
                          </div>
                          {item.meaningEs && (
                            <p className="text-xs text-slate-600 dark:text-slate-400 truncate mt-0.5">
                              {item.meaningEs}
                            </p>
                          )}
                        </div>
                        <span className="font-mono text-xs font-semibold text-sky-700 dark:text-sky-400 shrink-0">
                          {item.cefrLevel}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {history.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-5 text-center space-y-1.5">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    Consulta cualquier palabra, phrasal verb o expresión
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Verás pronunciación US/UK, alertas de falsos amigos, patrones de uso y ejemplos
                    cotidianos y tech.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="w-7 h-7 animate-spin text-sky-600 dark:text-sky-400" />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Consultando «{lastSubmittedQuery}»...
              </p>
            </div>
          )}

          {/* Error state */}
          {!loading && errorMsg && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-800/80 bg-rose-50 dark:bg-rose-950/30 p-4 space-y-3">
              <p className="text-sm text-rose-700 dark:text-rose-300">{errorMsg}</p>
              <button
                type="button"
                onClick={() => void runSearch(lastSubmittedQuery || queryInput, { skipCache: true })}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reintentar</span>
              </button>
            </div>
          )}

          {/* Entry Content */}
          {!loading && !errorMsg && entry && (
            <div className="space-y-5">
              {/* Term Header + Audio Controls */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-baseline gap-2.5 min-w-0">
                    <h3 className="text-2xl sm:text-3xl font-bold font-display tracking-tight text-slate-900 dark:text-white break-words">
                      {entry.term}
                    </h3>
                    <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      {entry.partOfSpeech}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="px-2.5 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800/80 font-mono text-xs font-bold text-sky-700 dark:text-sky-300">
                      {entry.cefrLevel}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        void runSearch(lastSubmittedQuery || entry.term, { skipCache: true })
                      }
                      disabled={loading}
                      title="Actualizar ficha desde IA"
                      aria-label={`Actualizar ficha de ${entry.term}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-500 hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-300 hover:border-sky-400 dark:hover:border-sky-600 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {entry.detectedLang === 'es' && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Equivalente natural en inglés para «{lastSubmittedQuery || queryInput}»
                  </p>
                )}

                {/* IPA + Spanish Phonetic Guide */}
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-slate-700 dark:text-slate-300">
                      <span>
                        <strong className="text-slate-500 dark:text-slate-400 font-sans">US</strong>{' '}
                        {entry.ipa.us}
                      </span>
                      {showIpaDiff && (
                        <span>
                          <strong className="text-slate-500 dark:text-slate-400 font-sans">UK</strong>{' '}
                          {entry.ipa.uk}
                        </span>
                      )}
                    </div>
                    {entry.pronunciationTip && (
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {entry.pronunciationTip}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakEnglish(entry.term, 'en-US', 'normal')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-sky-400 dark:hover:border-sky-500 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                      <span>US</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => speakEnglish(entry.term, 'en-GB', 'normal')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-sky-400 dark:hover:border-sky-500 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                      <span>UK</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => speakEnglish(entry.term, accent, 'slow')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-sky-400 dark:hover:border-sky-500 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                      <span>Lento (0.75x)</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Conditional False Friend Alert */}
              {entry.falseFriendAlert && (
                <div className="rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-700/70 p-3.5 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                      Cuidado: falso amigo
                    </p>
                    <p className="text-sm text-amber-950 dark:text-amber-100 leading-relaxed">
                      {entry.falseFriendAlert}
                    </p>
                  </div>
                </div>
              )}

              {/* Conditional Usage Pattern */}
              {entry.usagePattern && (
                <div className="rounded-xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/70 p-3.5 space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wide text-sky-800 dark:text-sky-300">
                    Cómo se usa
                  </p>
                  <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                    {entry.usagePattern}
                  </p>
                </div>
              )}

              {/* Conditional Forms / Conjugation Table */}
              {entry.forms && (
                <section className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      {entry.forms.type === 'verb' ? 'Conjugación' : 'Formas clave'}
                    </h4>
                    {entry.forms.type === 'verb' && entry.forms.isIrregular && (
                      <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                        Verbo irregular
                      </span>
                    )}
                  </div>

                  {entry.forms.type === 'verb' ? (
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {[
                        { label: 'Base', value: entry.forms.base, audio: false },
                        { label: 'Pasado', value: entry.forms.past, audio: true },
                        { label: 'Participio', value: entry.forms.participle, audio: true },
                        { label: 'Gerundio (-ing)', value: entry.forms.gerund, audio: false },
                        { label: '3ª persona', value: entry.forms.thirdPerson, audio: false },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-2.5 flex flex-col justify-between gap-1"
                        >
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            {item.label}
                          </span>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-sm font-semibold text-slate-900 dark:text-white break-words">
                              {item.value || '—'}
                            </span>
                            {item.audio && item.value && (
                              <button
                                type="button"
                                onClick={() => speakEnglish(item.value, accent, speechSpeed)}
                                aria-label={`Escuchar ${item.value}`}
                                className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-sky-600 dark:text-sky-400 hover:bg-sky-100 dark:hover:bg-sky-950/60 shrink-0"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {entry.forms.items.map((item) => (
                        <div
                          key={`${item.label}-${item.value}`}
                          className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-2.5"
                        >
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {item.label}
                          </p>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                            {item.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* Senses */}
              {entry.senses.length > 0 && (
                <section className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Significados principales
                  </h4>
                  <div className="space-y-2.5">
                    {entry.senses.map((sense, idx) => (
                      <div
                        key={`${sense.meaningEs}-${idx}`}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-3.5 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">
                            <span className="font-mono text-xs text-slate-400 mr-1.5">
                              {idx + 1}.
                            </span>
                            {sense.meaningEs}
                          </p>
                          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 shrink-0">
                            {REGISTER_LABELS[sense.register] || sense.register}
                          </span>
                        </div>

                        {sense.nuance && (
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {sense.nuance}
                          </p>
                        )}

                        <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800/80 flex items-start justify-between gap-2">
                          <div className="space-y-0.5 min-w-0">
                            <p className="text-sm text-slate-800 dark:text-slate-100">
                              {sense.exampleEn}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {sense.exampleEs}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => speakEnglish(sense.exampleEn, accent, speechSpeed)}
                            aria-label="Escuchar ejemplo"
                            className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/60 shrink-0"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Contextual Examples: Everyday & Tech */}
              {(entry.examples?.everyday?.en || entry.examples?.tech?.en) && (
                <section className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Ejemplos en contexto
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {entry.examples.everyday?.en && (
                      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            Cotidiano real
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              speakEnglish(entry.examples.everyday.en, accent, speechSpeed)
                            }
                            aria-label="Escuchar ejemplo cotidiano"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-sky-600 dark:text-sky-400 hover:bg-sky-100 dark:hover:bg-sky-950/60"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
                          {entry.examples.everyday.en}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {entry.examples.everyday.es}
                        </p>
                      </div>
                    )}

                    {entry.examples.tech?.en && (
                      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wide text-sky-700 dark:text-sky-400">
                            Tech y trabajo
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              speakEnglish(entry.examples.tech?.en, accent, speechSpeed)
                            }
                            aria-label="Escuchar ejemplo tech"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-sky-600 dark:text-sky-400 hover:bg-sky-100 dark:hover:bg-sky-950/60"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
                          {entry.examples.tech.en}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {entry.examples.tech.es}
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Collocations */}
              {entry.collocations.length > 0 && (
                <section className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Colocaciones frecuentes
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {entry.collocations.map((col) => (
                      <button
                        key={col.phrase}
                        type="button"
                        onClick={() => void runSearch(col.phrase)}
                        className="group text-left px-3 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-sky-400 dark:hover:border-sky-600 transition-colors"
                      >
                        <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100 group-hover:text-sky-700 dark:group-hover:text-sky-300">
                          {col.phrase}
                        </span>
                        <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                          {col.meaningEs}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Word Family */}
              {entry.wordFamily.length > 0 && (
                <section className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Familia de palabras
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {entry.wordFamily.map((item) => (
                      <button
                        key={item.word}
                        type="button"
                        onClick={() => void runSearch(item.word)}
                        className="group text-left px-3 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-sky-400 dark:hover:border-sky-600 transition-colors"
                      >
                        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 group-hover:text-sky-700 dark:group-hover:text-sky-300">
                          {item.word}
                        </span>{' '}
                        <span className="text-[11px] text-slate-400">({item.partOfSpeechEs})</span>
                        <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                          {item.meaningEs}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Related & Contrasts */}
              {entry.related.length > 0 && (
                <section className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Relacionados y contrastes
                  </h4>
                  <div className="space-y-2">
                    {entry.related.map((rel) => {
                      const targetTerm = extractSearchableRelatedTerm(rel.term, entry.term);
                      return (
                        <button
                          key={rel.term}
                          type="button"
                          onClick={() => void runSearch(targetTerm)}
                          className="w-full text-left px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-sky-400 dark:hover:border-sky-600 flex items-start justify-between gap-3 transition-colors"
                        >
                          <div className="min-w-0">
                            <span className="text-sm font-semibold text-sky-700 dark:text-sky-400">
                              {rel.term}
                            </span>
                            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                              {rel.noteEs}
                            </p>
                          </div>
                          <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* External WordReference Forums Link */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <a
                  href={`https://www.wordreference.com/enes/${encodeURIComponent(entry.term)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400 transition-colors py-1"
                >
                  <span>Ver foros en WordReference</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Bottom Action Bar when Entry is Active */}
        {!loading && !errorMsg && entry && (
          <div className="shrink-0 px-4 sm:px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] flex flex-wrap items-center gap-2 pb-safe">
            <button
              type="button"
              onClick={handleSaveToReview}
              disabled={isAlreadyInSrs}
              className={`flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                isAlreadyInSrs
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 cursor-default'
                  : 'bg-sky-600 hover:bg-sky-500 text-white'
              }`}
            >
              {isAlreadyInSrs ? (
                <>
                  <Check className="w-4 h-4 shrink-0" />
                  <span>Guardado en Repaso</span>
                </>
              ) : (
                <>
                  <BookmarkPlus className="w-4 h-4 shrink-0" />
                  <span>+ Guardar en Repaso</span>
                </>
              )}
            </button>

            {primaryExample && (
              <button
                type="button"
                onClick={handleSaveForVoice}
                disabled={isAlreadyInVoiceQueue}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border text-sm font-semibold transition-colors whitespace-nowrap ${
                  isAlreadyInVoiceQueue
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 cursor-default'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {isAlreadyInVoiceQueue ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" />
                    <span>En Pendientes de voz</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4 shrink-0 text-sky-600 dark:text-sky-400" />
                    <span>Guardar para voz</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
