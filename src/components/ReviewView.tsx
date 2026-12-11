import React, { useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  Mic,
  Plus,
  Trash2,
  Volume2,
} from 'lucide-react';
import { speakEnglish } from '../services/speech';
import type { SRSRating } from '../services/storage';
import type {
  AccentPreference,
  ErrorCategory,
  ErrorEntry,
  PendingVoiceItem,
  SpeechSpeed,
  SRSCard,
} from '../types';

interface ReviewViewProps {
  srsCards: SRSCard[];
  errorJournal: ErrorEntry[];
  voiceQueue: PendingVoiceItem[];
  accent: AccentPreference;
  speechSpeed: SpeechSpeed;
  onReviewCard: (cardId: string, rating: SRSRating) => void;
  onAddCard: (card: {
    front: string;
    back: string;
    example: string;
    contextTag?: string;
    source?: 'error' | 'custom';
    fromErrorId?: string;
  }) => void;
  onDeleteCard: (cardId: string) => void;
  onToggleErrorResolved: (errorId: string) => void;
  onPracticeQueuedVoice: (item: PendingVoiceItem) => void;
  onRemoveFromVoiceQueue: (id: string) => void;
}

type ReviewSubTab = 'srs' | 'errors' | 'voice';

const CATEGORY_LABELS: Record<ErrorCategory | 'all', string> = {
  all: 'Todos',
  grammar: 'Gramática',
  vocabulary: 'Vocabulario',
  prepositions: 'Preposiciones',
  pronunciation: 'Pronunciación',
  listening: 'Escucha',
};

function formatNextReview(ts: number): string {
  const diffMs = ts - Date.now();
  if (diffMs <= 0) return 'Listo ahora';
  const mins = Math.round(diffMs / 60000);
  if (mins < 60) return `En ${mins} min`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `En ${hours} h`;
  const days = Math.round(hours / 24);
  return `En ${days} ${days === 1 ? 'día' : 'días'}`;
}

export const ReviewView: React.FC<ReviewViewProps> = ({
  srsCards,
  errorJournal,
  voiceQueue,
  accent,
  speechSpeed,
  onReviewCard,
  onAddCard,
  onDeleteCard,
  onToggleErrorResolved,
  onPracticeQueuedVoice,
  onRemoveFromVoiceQueue,
}) => {
  const [subTab, setSubTab] = useState<ReviewSubTab>('srs');
  const [flipped, setFlipped] = useState(false);
  const [practiceAllMode, setPracticeAllMode] = useState(false);
  const [practiceAllIdx, setPracticeAllIdx] = useState(0);
  const [showFullDeck, setShowFullDeck] = useState(false);

  // New card form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [newExample, setNewExample] = useState('');

  // Error filter
  const [errorFilter, setErrorFilter] = useState<ErrorCategory | 'all'>('all');

  const dueCards = useMemo(() => {
    const now = Date.now();
    return srsCards
      .filter((c) => c.nextReviewAt <= now)
      .sort((a, b) => a.nextReviewAt - b.nextReviewAt);
  }, [srsCards]);

  const activeCard: SRSCard | undefined = practiceAllMode
    ? srsCards[practiceAllIdx % Math.max(1, srsCards.length)]
    : dueCards[0];

  const filteredErrors = useMemo(() => {
    if (errorFilter === 'all') return errorJournal;
    return errorJournal.filter((e) => e.category === errorFilter);
  }, [errorJournal, errorFilter]);

  const handleRate = (rating: SRSRating) => {
    if (!activeCard) return;
    onReviewCard(activeCard.id, rating);
    setFlipped(false);
    if (practiceAllMode) {
      setPracticeAllIdx((i) => i + 1);
    }
  };

  const handleCreateCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFront.trim() || !newBack.trim()) return;
    onAddCard({
      front: newFront.trim(),
      back: newBack.trim(),
      example: newExample.trim() || newFront.trim(),
      contextTag: 'Personal',
      source: 'custom',
    });
    setNewFront('');
    setNewBack('');
    setNewExample('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display tracking-tight text-slate-900 dark:text-white">
          Repaso inteligente
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Refuerza vocabulario clave, tus errores recientes y prácticas pendientes.
        </p>
      </div>

      {/* Sub-navigation */}
      <div
        role="tablist"
        aria-label="Secciones de repaso"
        className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
      >
        {(
          [
            { id: 'srs', label: `Tarjetas (${dueCards.length})` },
            { id: 'errors', label: `Errores (${errorJournal.filter((e) => !e.resolved).length})` },
            { id: 'voice', label: `Voz (${voiceQueue.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={subTab === tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`py-2.5 px-2 rounded-xl text-xs sm:text-sm font-semibold transition-all min-h-[44px] whitespace-nowrap font-mono tabular-nums ${
              subTab === tab.id
                ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: SRS FLASHCARDS */}
      {subTab === 'srs' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {dueCards.length} pendientes ahora · {srsCards.length} tarjetas en tu mazo
            </span>
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[38px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nueva tarjeta</span>
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleCreateCard}
              className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-5 space-y-3"
            >
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Agregar expresión para repasar
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={newFront}
                  onChange={(e) => setNewFront(e.target.value)}
                  placeholder="Expresión en inglés (ej. edge case)"
                  className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                />
                <input
                  type="text"
                  required
                  value={newBack}
                  onChange={(e) => setNewBack(e.target.value)}
                  placeholder="Significado en español (ej. caso borde)"
                  className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                />
              </div>
              <input
                type="text"
                value={newExample}
                onChange={(e) => setNewExample(e.target.value)}
                placeholder="Frase de ejemplo real en inglés (opcional)"
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 min-h-[38px]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold min-h-[38px]"
                >
                  Guardar tarjeta
                </button>
              </div>
            </form>
          )}

          {/* Active Study Card */}
          {activeCard ? (
            <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {activeCard.contextTag} · Nivel {activeCard.level}
                </span>
                <button
                  type="button"
                  onClick={() => speakEnglish(activeCard.front, accent, speechSpeed)}
                  className="inline-flex items-center gap-1.5 text-sky-600 dark:text-sky-400 font-semibold hover:underline min-h-[32px]"
                >
                  <Volume2 className="w-4 h-4" /> Escuchar
                </button>
              </div>

              <div className="py-6 text-center space-y-3">
                <p className="text-2xl sm:text-3xl font-bold font-display text-slate-900 dark:text-white text-balance">
                  {activeCard.front}
                </p>

                {flipped && (
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3 max-w-xl mx-auto">
                    <p className="text-base font-medium text-sky-700 dark:text-sky-300">
                      {activeCard.back}
                    </p>
                    {activeCard.example && (
                      <div className="space-y-1.5">
                        <p className="text-sm text-slate-600 dark:text-slate-300 italic">
                          “{activeCard.example}”
                        </p>
                        <button
                          type="button"
                          onClick={() => speakEnglish(activeCard.example, accent, speechSpeed)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-sky-600 dark:hover:text-sky-400"
                        >
                          <Volume2 className="w-3.5 h-3.5" /> Escuchar ejemplo
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {!flipped ? (
                <button
                  type="button"
                  onClick={() => setFlipped(true)}
                  className="w-full py-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 min-h-[48px]"
                >
                  <Eye className="w-4 h-4" />
                  <span>Mostrar respuesta y ejemplo</span>
                </button>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleRate('hard')}
                    className="py-3 px-4 rounded-xl border border-rose-300 dark:border-rose-800/80 bg-rose-50/60 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 text-xs sm:text-sm font-semibold hover:bg-rose-100/70 dark:hover:bg-rose-950/50 min-h-[48px]"
                  >
                    Me costó / Repetir pronto
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('good')}
                    className="py-3 px-4 rounded-xl border border-amber-300 dark:border-amber-800/80 bg-amber-50/60 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-xs sm:text-sm font-semibold hover:bg-amber-100/70 dark:hover:bg-amber-950/50 min-h-[48px]"
                  >
                    Bien / En 3 días
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('mastered')}
                    className="py-3 px-4 rounded-xl border border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm font-semibold hover:bg-emerald-100/70 dark:hover:bg-emerald-950/50 min-h-[48px]"
                  >
                    Dominado / En 7+ días
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-8 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
              <h3 className="text-lg font-bold font-display text-slate-900 dark:text-white">
                ¡Estás al día con tu repaso!
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No tienes tarjetas pendientes en este momento. Puedes repasar todo tu mazo si quieres seguir practicando.
              </p>
              {srsCards.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setPracticeAllMode(true);
                    setPracticeAllIdx(0);
                    setFlipped(false);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[44px]"
                >
                  Repasar mazo completo ({srsCards.length})
                </button>
              )}
            </div>
          )}

          {/* Deck Overview — collapsed by default while user has an active flashcard session to avoid spoilers */}
          <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 overflow-hidden">
            {activeCard ? (
              <div className="px-5 py-3.5 flex items-center justify-between gap-3">
                <button
                  type="button"
                  aria-expanded={showFullDeck}
                  onClick={() => setShowFullDeck((v) => !v)}
                  className="flex-1 flex items-center justify-between gap-3 text-left min-h-[36px] text-sm font-semibold text-slate-800 dark:text-slate-100 hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
                >
                  <span>
                    {showFullDeck
                      ? `Ocultar mazo completo (${srsCards.length})`
                      : `Ver mazo completo (${srsCards.length})`}
                  </span>
                  {showFullDeck ? (
                    <ChevronUp className="w-4 h-4 shrink-0 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 shrink-0 text-slate-400" />
                  )}
                </button>
                {practiceAllMode && (
                  <button
                    type="button"
                    onClick={() => setPracticeAllMode(false)}
                    className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
                  >
                    Solo pendientes
                  </button>
                )}
              </div>
            ) : (
              <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Todas tus tarjetas ({srsCards.length})
                </h3>
              </div>
            )}

            {(!activeCard || showFullDeck) && (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-slate-100 dark:border-slate-800">
                {srsCards.map((card) => (
                  <li
                    key={card.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {card.front}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {card.back} · Próximo repaso: {formatNextReview(card.nextReviewAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => speakEnglish(card.front, accent, speechSpeed)}
                        aria-label="Escuchar"
                        className="p-2 rounded-lg text-slate-500 hover:text-sky-600 dark:hover:text-sky-400"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCard(card.id)}
                        aria-label="Eliminar tarjeta"
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: ERROR JOURNAL */}
      {subTab === 'errors' && (
        <div className="space-y-5">
          {/* Category Filter Buttons */}
          <div className="flex flex-wrap gap-2">
            {(['all', 'grammar', 'vocabulary', 'prepositions', 'pronunciation', 'listening'] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setErrorFilter(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors min-h-[38px] whitespace-nowrap ${
                    errorFilter === cat
                      ? 'bg-sky-600 border-sky-600 text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              )
            )}
          </div>

          {filteredErrors.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-8 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No hay errores registrados en esta categoría. Los errores que aparezcan en tus
                prácticas se guardarán aquí automáticamente.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredErrors.map((err) => (
                <div
                  key={err.id}
                  className={`rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-5 space-y-2.5 ${
                    err.resolved ? 'opacity-65' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      <strong className="text-sky-600 dark:text-sky-400">
                        {CATEGORY_LABELS[err.category]}
                      </strong>{' '}
                      · {err.sourceModule} · {new Date(err.createdAt).toLocaleDateString('es-ES')}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleErrorResolved(err.id)}
                      className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:underline"
                    >
                      {err.resolved ? 'Reabrir' : 'Marcar resuelto'}
                    </button>
                  </div>

                  <div className="text-sm space-y-1">
                    {err.original && (
                      <p className="text-rose-600 dark:text-rose-400 line-through">
                        {err.original}
                      </p>
                    )}
                    <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                      {err.correction}
                    </p>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {err.explanationEs}
                  </p>

                  <div className="pt-1 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => speakEnglish(err.correction, accent, speechSpeed)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-sky-600 dark:hover:text-sky-400 min-h-[34px]"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Escuchar corrección
                    </button>

                    <button
                      type="button"
                      disabled={err.addedToSrs}
                      onClick={() =>
                        onAddCard({
                          front: err.correction,
                          back: err.explanationEs.slice(0, 140),
                          example: err.correction,
                          contextTag: CATEGORY_LABELS[err.category],
                          source: 'error',
                          fromErrorId: err.id,
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline disabled:text-emerald-600 min-h-[34px]"
                    >
                      {err.addedToSrs ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Guardada en tarjetas
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="w-3.5 h-3.5" /> Guardar en tarjetas
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PENDING VOICE QUEUE */}
      {subTab === 'voice' && (
        <div className="space-y-4">
          {voiceQueue.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-8 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Tu lista de pendientes de voz está vacía. Las frases que guardes para después
                aparecerán aquí listas para practicar.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {voiceQueue.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.contextTagEs} · Nivel {item.level}
                    </p>
                    <p className="text-base font-semibold text-slate-900 dark:text-white">
                      “{item.sentence}”
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.translationEs}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onPracticeQueuedVoice(item)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold min-h-[42px] whitespace-nowrap"
                    >
                      <Mic className="w-3.5 h-3.5" />
                      <span>Practicar ahora</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveFromVoiceQueue(item.id)}
                      aria-label="Quitar de pendientes"
                      className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-500 min-h-[42px]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
