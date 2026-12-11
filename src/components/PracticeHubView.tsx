import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookCheck,
  ChevronRight,
  FileText,
  Headphones,
  Languages,
  MessageSquare,
  Mic,
  PenLine,
  SlidersHorizontal,
} from 'lucide-react';
import { CEFR_LEVELS } from '../data/curriculum';
import { VOCAB_CATEGORIES } from '../data/vocabulary';
import type {
  AccentPreference,
  CEFRLevel,
  ContextMode,
  CurriculumTopic,
  ErrorCategory,
  PendingVoiceItem,
  PracticeTab,
  SpeechSpeed,
  UserProgressState,
} from '../types';
import { ContextSelector } from './ContextSelector';
import { GrammarTutor } from './practice/GrammarTutor';
import { ListeningLab } from './practice/ListeningLab';
import { PronunciationLab } from './practice/PronunciationLab';
import { ReadingLab } from './practice/ReadingLab';
import { RoleplayLab } from './practice/RoleplayLab';
import { VocabularyLab, type VocabCategoryFilter } from './practice/VocabularyLab';
import { WritingLab } from './practice/WritingLab';

interface PracticeHubViewProps {
  activeTab: PracticeTab;
  onChangeTab: (tab: PracticeTab) => void;
  mobileLabOpen: boolean;
  onMobileLabOpenChange: (open: boolean) => void;
  state: UserProgressState;
  queuedVoiceItem: PendingVoiceItem | null;
  onClearQueuedVoiceItem: () => void;
  selectedGrammarTopic: CurriculumTopic | null;
  onClearSelectedGrammarTopic: () => void;
  onOpenDictionary: (query: string) => void;
  onChangeContext: (mode: ContextMode) => void;
  onChangeLevel: (level: CEFRLevel) => void;
  onChangeAccent: (accent: AccentPreference) => void;
  onChangeSpeed: (speed: SpeechSpeed) => void;
  onDeferVoice: (item: Omit<PendingVoiceItem, 'id' | 'addedAt'>) => void;
  onRemoveFromVoiceQueue: (id: string) => void;
  onToggleLearnedVocab: (word: string) => void;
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

const TABS: Array<{
  id: PracticeTab;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'vocabulary', label: 'Vocabulario', subtitle: 'Palabras y uso real', icon: Languages },
  { id: 'reading', label: 'Lectura', subtitle: 'Textos reales y comprensión', icon: FileText },
  { id: 'listening', label: 'Escucha', subtitle: 'Comprensión auditiva', icon: Headphones },
  { id: 'pronunciation', label: 'Pronunciación', subtitle: 'Voz y fluidez', icon: Mic },
  { id: 'writing', label: 'Escritura', subtitle: 'Corrección natural', icon: PenLine },
  { id: 'grammar', label: 'Gramática', subtitle: 'Ejercicios prácticos', icon: BookCheck },
  { id: 'roleplay', label: 'Conversación', subtitle: 'Diálogos breves', icon: MessageSquare },
];

export const PracticeHubView: React.FC<PracticeHubViewProps> = ({
  activeTab,
  onChangeTab,
  mobileLabOpen,
  onMobileLabOpenChange,
  state,
  queuedVoiceItem,
  onClearQueuedVoiceItem,
  selectedGrammarTopic,
  onClearSelectedGrammarTopic,
  onOpenDictionary,
  onChangeContext,
  onChangeLevel,
  onChangeAccent,
  onChangeSpeed,
  onDeferVoice,
  onRemoveFromVoiceQueue,
  onToggleLearnedVocab,
  onLogErrors,
  onAddFlashcard,
  onSessionComplete,
}) => {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [vocabLevel, setVocabLevel] = useState<CEFRLevel>(state.currentLevel);
  const [readingLevel, setReadingLevel] = useState<CEFRLevel>(state.currentLevel);
  const [vocabCategory, setVocabCategory] = useState<VocabCategoryFilter>('all');

  useEffect(() => {
    setVocabLevel(state.currentLevel);
    setReadingLevel(state.currentLevel);
  }, [state.currentLevel]);

  useEffect(() => {
    setMobileFiltersOpen(false);
  }, [activeTab, mobileLabOpen]);

  const activeTabInfo = TABS.find((t) => t.id === activeTab) || TABS[0];
  const activeLevelForBar =
    activeTab === 'vocabulary'
      ? vocabLevel
      : activeTab === 'reading'
        ? readingLevel
        : activeTab === 'grammar' && selectedGrammarTopic
          ? selectedGrammarTopic.level
          : state.currentLevel;

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Desktop Header + Segmented Tabs */}
      <div className="hidden md:block space-y-6">
        <div>
          <h1 className="text-2xl font-bold font-display tracking-tight text-slate-900 dark:text-white">
            Practicar
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Elige cómo quieres practicar hoy
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Módulos de práctica"
          className="grid grid-cols-4 lg:grid-cols-7 gap-1.5 p-1.5 rounded-2xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => onChangeTab(tab.id)}
                className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all min-h-[44px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-500 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Step 1: Clean Hub Grid (< md when no lab is open) */}
      {!mobileLabOpen && (
        <div className="md:hidden space-y-4">
          <div>
            <h1 className="text-2xl font-bold font-display tracking-tight text-slate-900 dark:text-white">
              Practicar
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Elige una habilidad para empezar al instante.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {TABS.map((tab, idx) => {
              const Icon = tab.icon;
              const isOddLast = TABS.length % 2 === 1 && idx === TABS.length - 1;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    onChangeTab(tab.id);
                    onMobileLabOpenChange(true);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`text-left p-4 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 active:scale-[0.98] hover:border-sky-500/70 transition-all flex flex-col justify-between gap-3 min-h-[104px] ${
                    isOddLast ? 'col-span-2' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 inline-flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </div>
                  <div>
                    <p className="text-sm font-bold font-display text-slate-900 dark:text-white">
                      {tab.label}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                      {tab.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Mobile Step 2: Compact Active Lab Top Bar + Collapsible Filters (< md) */}
      {mobileLabOpen && (
        <div className="md:hidden space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => onMobileLabOpenChange(false)}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 -ml-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[40px] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Practicar</span>
            </button>

            <div className="min-w-0 text-center">
              <h1 className="text-sm font-bold font-display text-slate-900 dark:text-white truncate">
                {activeTabInfo.label}
              </h1>
              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 leading-none mt-0.5">
                Nivel {activeLevelForBar}
              </p>
            </div>

            <button
              type="button"
              aria-expanded={mobileFiltersOpen}
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold min-h-[40px] whitespace-nowrap shrink-0 transition-colors ${
                mobileFiltersOpen
                  ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-400 dark:border-sky-600 text-sky-700 dark:text-sky-300'
                  : 'bg-white dark:bg-[#0f172a] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              <span>Filtros</span>
            </button>
          </div>

          {mobileFiltersOpen && (
            <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-4 space-y-4">
              {/* Enfoque */}
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Enfoque</p>
                <ContextSelector value={state.preferences.contextMode} onChange={onChangeContext} compact />
              </div>

              {/* Nivel */}
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Nivel</p>
                <div className="grid grid-cols-5 gap-1.5">
                  {CEFR_LEVELS.map(({ level: lvl }) => {
                    const selected = activeLevelForBar === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => {
                          if (activeTab === 'vocabulary') {
                            setVocabLevel(lvl);
                          } else if (activeTab === 'reading') {
                            setReadingLevel(lvl);
                          } else {
                            if (activeTab === 'grammar' && selectedGrammarTopic) {
                              onClearSelectedGrammarTopic();
                            }
                            onChangeLevel(lvl);
                          }
                        }}
                        className={`py-2 rounded-lg text-xs font-mono font-bold border transition-colors min-h-[38px] ${
                          selected
                            ? 'bg-sky-600 border-sky-600 text-white'
                            : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {lvl}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Categoría (solo Vocabulario) */}
              {activeTab === 'vocabulary' && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Categoría</p>
                  <div className="flex flex-wrap gap-1.5">
                    {VOCAB_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setVocabCategory(cat.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors min-h-[36px] ${
                          vocabCategory === cat.id
                            ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 border-sky-300 dark:border-sky-700'
                            : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Acento y velocidad (Lectura, Escucha y Pronunciación) */}
              {(activeTab === 'reading' ||
                activeTab === 'listening' ||
                activeTab === 'pronunciation') && (
                <div className="grid grid-cols-2 gap-3 pt-1 border-t border-slate-100 dark:border-slate-800">
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Acento</p>
                    <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      {(
                        [
                          { id: 'en-US', label: 'US' },
                          { id: 'en-GB', label: 'UK' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onChangeAccent(opt.id)}
                          className={`py-1.5 rounded-lg text-xs font-semibold min-h-[34px] ${
                            state.preferences.accent === opt.id
                              ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Velocidad</p>
                    <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      {(
                        [
                          { id: 'normal', label: '1x' },
                          { id: 'slow', label: '0.75x' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onChangeSpeed(opt.id)}
                          className={`py-1.5 rounded-lg text-xs font-semibold min-h-[34px] ${
                            state.preferences.speechSpeed === opt.id
                              ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Active Module Content (always visible on md+, visible on mobile only in Step 2) */}
      <div className={mobileLabOpen ? 'block' : 'hidden md:block'}>
        {activeTab === 'vocabulary' && (
          <VocabularyLab
            level={state.currentLevel}
            selectedLevel={vocabLevel}
            onChangeSelectedLevel={setVocabLevel}
            category={vocabCategory}
            onChangeCategory={setVocabCategory}
            contextMode={state.preferences.contextMode}
            silentMode={state.preferences.silentMode}
            accent={state.preferences.accent}
            speechSpeed={state.preferences.speechSpeed}
            learnedWords={state.learnedVocabWords || []}
            savedFlashcardFronts={state.srsCards.map((c) => c.front)}
            onOpenDictionary={onOpenDictionary}
            onToggleLearnedWord={onToggleLearnedVocab}
            onAddFlashcard={onAddFlashcard}
            onLogErrors={onLogErrors}
            onSessionComplete={onSessionComplete}
          />
        )}

        {activeTab === 'reading' && (
          <ReadingLab
            level={state.currentLevel}
            selectedLevel={readingLevel}
            onChangeSelectedLevel={setReadingLevel}
            contextMode={state.preferences.contextMode}
            accent={state.preferences.accent}
            speechSpeed={state.preferences.speechSpeed}
            savedFlashcardFronts={state.srsCards.map((c) => c.front)}
            onChangeAccent={onChangeAccent}
            onChangeSpeed={onChangeSpeed}
            onOpenDictionary={onOpenDictionary}
            onAddFlashcard={onAddFlashcard}
            onLogErrors={onLogErrors}
            onSessionComplete={onSessionComplete}
          />
        )}

        {activeTab === 'listening' && (
          <ListeningLab
            level={state.currentLevel}
            contextMode={state.preferences.contextMode}
            accent={state.preferences.accent}
            speechSpeed={state.preferences.speechSpeed}
            recentPrompts={state.recentPrompts}
            savedFlashcardFronts={state.srsCards.map((c) => c.front)}
            onChangeAccent={onChangeAccent}
            onChangeSpeed={onChangeSpeed}
            onLogErrors={onLogErrors}
            onAddFlashcard={onAddFlashcard}
            onSessionComplete={onSessionComplete}
          />
        )}

        {activeTab === 'pronunciation' && (
          <PronunciationLab
            level={state.currentLevel}
            contextMode={state.preferences.contextMode}
            silentMode={state.preferences.silentMode}
            accent={state.preferences.accent}
            speechSpeed={state.preferences.speechSpeed}
            recentPrompts={state.recentPrompts}
            queuedItem={queuedVoiceItem}
            onClearQueuedItem={onClearQueuedVoiceItem}
            onChangeAccent={onChangeAccent}
            onChangeSpeed={onChangeSpeed}
            onDeferVoice={onDeferVoice}
            onRemoveFromVoiceQueue={onRemoveFromVoiceQueue}
            onLogErrors={onLogErrors}
            onSessionComplete={onSessionComplete}
          />
        )}

        {activeTab === 'writing' && (
          <WritingLab
            level={state.currentLevel}
            contextMode={state.preferences.contextMode}
            accent={state.preferences.accent}
            speechSpeed={state.preferences.speechSpeed}
            recentPrompts={state.recentPrompts}
            onLogErrors={onLogErrors}
            onAddFlashcard={onAddFlashcard}
            onSessionComplete={onSessionComplete}
          />
        )}

        {activeTab === 'grammar' && (
          <GrammarTutor
            level={state.currentLevel}
            contextMode={state.preferences.contextMode}
            recentPrompts={state.recentPrompts}
            selectedTopic={selectedGrammarTopic}
            onClearSelectedTopic={onClearSelectedGrammarTopic}
            onLogErrors={onLogErrors}
            onAddFlashcard={onAddFlashcard}
            onSessionComplete={onSessionComplete}
          />
        )}

        {activeTab === 'roleplay' && (
          <RoleplayLab
            level={state.currentLevel}
            contextMode={state.preferences.contextMode}
            silentMode={state.preferences.silentMode}
            accent={state.preferences.accent}
            speechSpeed={state.preferences.speechSpeed}
            autoPlayAudio={state.preferences.autoPlayRoleplay}
            onLogErrors={onLogErrors}
            onDeferVoice={onDeferVoice}
            onSessionComplete={onSessionComplete}
          />
        )}
      </div>
    </div>
  );
};
