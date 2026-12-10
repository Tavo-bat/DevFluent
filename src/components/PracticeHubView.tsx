import React from 'react';
import { BookCheck, Headphones, Languages, MessageSquare, Mic, PenLine } from 'lucide-react';
import type {
  AccentPreference,
  CEFRLevel,
  ErrorCategory,
  PendingVoiceItem,
  PracticeTab,
  SpeechSpeed,
  UserProgressState,
} from '../types';
import { GrammarTutor } from './practice/GrammarTutor';
import { ListeningLab } from './practice/ListeningLab';
import { PronunciationLab } from './practice/PronunciationLab';
import { RoleplayLab } from './practice/RoleplayLab';
import { VocabularyLab } from './practice/VocabularyLab';
import { WritingLab } from './practice/WritingLab';

interface PracticeHubViewProps {
  activeTab: PracticeTab;
  onChangeTab: (tab: PracticeTab) => void;
  state: UserProgressState;
  queuedVoiceItem: PendingVoiceItem | null;
  onClearQueuedVoiceItem: () => void;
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

const TABS: Array<{ id: PracticeTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'vocabulary', label: 'Vocabulario', icon: Languages },
  { id: 'listening', label: 'Escucha', icon: Headphones },
  { id: 'pronunciation', label: 'Pronunciación', icon: Mic },
  { id: 'writing', label: 'Escritura', icon: PenLine },
  { id: 'grammar', label: 'Gramática', icon: BookCheck },
  { id: 'roleplay', label: 'Conversación', icon: MessageSquare },
];

export const PracticeHubView: React.FC<PracticeHubViewProps> = ({
  activeTab,
  onChangeTab,
  state,
  queuedVoiceItem,
  onClearQueuedVoiceItem,
  onChangeAccent,
  onChangeSpeed,
  onDeferVoice,
  onRemoveFromVoiceQueue,
  onToggleLearnedVocab,
  onLogErrors,
  onAddFlashcard,
  onSessionComplete,
}) => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display tracking-tight text-slate-900 dark:text-white">
          Practicar
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Elige cómo quieres practicar hoy
        </p>
      </div>

      {/* Segmented Module Tabs */}
      <div
        role="tablist"
        aria-label="Módulos de práctica"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 p-1.5 rounded-2xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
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
              className={`inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all min-h-[44px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-500 ${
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

      {/* Active Module Content */}
      {activeTab === 'vocabulary' && (
        <VocabularyLab
          level={state.currentLevel}
          contextMode={state.preferences.contextMode}
          silentMode={state.preferences.silentMode}
          accent={state.preferences.accent}
          speechSpeed={state.preferences.speechSpeed}
          learnedWords={state.learnedVocabWords || []}
          savedFlashcardFronts={state.srsCards.map((c) => c.front)}
          onToggleLearnedWord={onToggleLearnedVocab}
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
  );
};
