import { useEffect, useMemo, useState } from 'react';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { DictionaryModal } from './components/DictionaryModal';
import { PlacementTestModal } from './components/PlacementTestModal';
import { PracticeHubView } from './components/PracticeHubView';
import { QuickSessionModal } from './components/QuickSessionModal';
import { ReviewView } from './components/ReviewView';
import { RoadmapView } from './components/RoadmapView';
import { SettingsView } from './components/SettingsView';
import { useAppProgress } from './hooks/useAppProgress';
import type { CurriculumTopic, NavSection, PendingVoiceItem, PracticeTab } from './types';

export default function App() {
  const {
    state,
    updatePreferences,
    setContextMode,
    toggleSilentMode,
    toggleTheme,
    setLevel,
    toggleLearnedVocab,
    recordSessionCompletion,
    recordTopicValidation,
    logErrors,
    toggleErrorResolved,
    addSRSCard,
    reviewSRSCard,
    deleteSRSCard,
    addToVoiceQueue,
    removeFromVoiceQueue,
    replaceState,
    resetProgress,
  } = useAppProgress();

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [practiceTab, setPracticeTab] = useState<PracticeTab>('vocabulary');
  const [mobilePracticeLabOpen, setMobilePracticeLabOpen] = useState(false);
  const [queuedVoiceItem, setQueuedVoiceItem] = useState<PendingVoiceItem | null>(null);
  const [selectedGrammarTopic, setSelectedGrammarTopic] = useState<CurriculumTopic | null>(null);
  const [showPlacement, setShowPlacement] = useState(false);
  const [showQuickSession, setShowQuickSession] = useState(false);
  const [showDictionary, setShowDictionary] = useState(false);
  const [dictionaryInitialQuery, setDictionaryInitialQuery] = useState<string | null>(null);

  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowDictionary((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const dueSrsCount = useMemo(() => {
    const now = Date.now();
    return state.srsCards.filter((c) => c.nextReviewAt <= now).length;
  }, [state.srsCards]);

  const savedFlashcardFronts = useMemo(
    () => state.srsCards.map((c) => c.front),
    [state.srsCards]
  );

  const queuedVoiceSentences = useMemo(
    () => state.voiceQueue.map((item) => item.sentence),
    [state.voiceQueue]
  );

  const handleOpenDictionaryWithQuery = (query: string) => {
    const clean = query.trim();
    if (clean) {
      setDictionaryInitialQuery(clean);
    }
    setShowDictionary(true);
  };

  const handleNavigate = (section: NavSection, tab?: PracticeTab) => {
    setActiveSection(section);
    if (tab) {
      setPracticeTab(tab);
      if (section === 'practice') {
        setMobilePracticeLabOpen(true);
      }
    } else if (section === 'practice') {
      setMobilePracticeLabOpen(false);
    } else {
      setMobilePracticeLabOpen(false);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePracticeTopicFromRoadmap = (topic: CurriculumTopic) => {
    setSelectedGrammarTopic(topic);
    setPracticeTab('grammar');
    setMobilePracticeLabOpen(true);
    setActiveSection('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePracticeQueuedVoice = (item: PendingVoiceItem) => {
    setQueuedVoiceItem(item);
    setPracticeTab('pronunciation');
    setMobilePracticeLabOpen(true);
    setActiveSection('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AppShell
      activeSection={activeSection}
      onNavigate={(section) => handleNavigate(section)}
      contextMode={state.preferences.contextMode}
      onChangeContext={setContextMode}
      silentMode={state.preferences.silentMode}
      onToggleSilentMode={toggleSilentMode}
      theme={state.preferences.theme}
      onToggleTheme={toggleTheme}
      currentLevel={state.currentLevel}
      placementCompleted={state.placementCompleted}
      dueSrsCount={dueSrsCount}
      voiceQueueCount={state.voiceQueue.length}
      hideMobileContextStrip={activeSection === 'practice' && mobilePracticeLabOpen}
      onOpenDictionary={() => setShowDictionary(true)}
    >
      {activeSection === 'dashboard' && (
        <DashboardView
          state={state}
          onStartQuickSession={() => setShowQuickSession(true)}
          onStartPlacementTest={() => setShowPlacement(true)}
          onSetLevel={(lvl) => setLevel(lvl)}
          onNavigate={handleNavigate}
          onPracticeQueuedVoice={handlePracticeQueuedVoice}
        />
      )}

      {activeSection === 'roadmap' && (
        <RoadmapView
          currentLevel={state.currentLevel}
          placementCompleted={state.placementCompleted}
          contextMode={state.preferences.contextMode}
          accent={state.preferences.accent}
          speechSpeed={state.preferences.speechSpeed}
          masteredTopicIds={state.masteredTopicIds}
          topicScores={state.topicScores}
          recentPrompts={state.recentPrompts}
          onStartPlacementTest={() => setShowPlacement(true)}
          onPracticeTopic={handlePracticeTopicFromRoadmap}
          onRecordTopicValidation={recordTopicValidation}
          onLogErrors={logErrors}
        />
      )}

      {activeSection === 'practice' && (
        <PracticeHubView
          activeTab={practiceTab}
          onChangeTab={setPracticeTab}
          mobileLabOpen={mobilePracticeLabOpen}
          onMobileLabOpenChange={setMobilePracticeLabOpen}
          state={state}
          queuedVoiceItem={queuedVoiceItem}
          onClearQueuedVoiceItem={() => setQueuedVoiceItem(null)}
          selectedGrammarTopic={selectedGrammarTopic}
          onClearSelectedGrammarTopic={() => setSelectedGrammarTopic(null)}
          onOpenDictionary={handleOpenDictionaryWithQuery}
          onChangeContext={setContextMode}
          onChangeLevel={(lvl) => setLevel(lvl)}
          onChangeAccent={(accent) => updatePreferences({ accent })}
          onChangeSpeed={(speechSpeed) => updatePreferences({ speechSpeed })}
          onDeferVoice={addToVoiceQueue}
          onRemoveFromVoiceQueue={removeFromVoiceQueue}
          onToggleLearnedVocab={toggleLearnedVocab}
          onLogErrors={logErrors}
          onAddFlashcard={(card) => addSRSCard({ ...card, source: 'custom' })}
          onSessionComplete={recordSessionCompletion}
        />
      )}

      {activeSection === 'review' && (
        <ReviewView
          srsCards={state.srsCards}
          errorJournal={state.errorJournal}
          voiceQueue={state.voiceQueue}
          accent={state.preferences.accent}
          speechSpeed={state.preferences.speechSpeed}
          onReviewCard={reviewSRSCard}
          onAddCard={addSRSCard}
          onDeleteCard={deleteSRSCard}
          onToggleErrorResolved={toggleErrorResolved}
          onPracticeQueuedVoice={handlePracticeQueuedVoice}
          onRemoveFromVoiceQueue={removeFromVoiceQueue}
        />
      )}

      {activeSection === 'settings' && (
        <SettingsView
          state={state}
          onUpdatePreferences={updatePreferences}
          onSetLevel={(lvl) => setLevel(lvl)}
          onImportState={replaceState}
          onResetProgress={resetProgress}
        />
      )}

      {showPlacement && (
        <PlacementTestModal
          contextMode={state.preferences.contextMode}
          onClose={() => setShowPlacement(false)}
          onApplyLevel={(level, summaryEs) => setLevel(level, summaryEs)}
        />
      )}

      {showQuickSession && (
        <QuickSessionModal
          level={state.currentLevel}
          contextMode={state.preferences.contextMode}
          silentMode={state.preferences.silentMode}
          accent={state.preferences.accent}
          speechSpeed={state.preferences.speechSpeed}
          recentPrompts={state.recentPrompts}
          onClose={() => setShowQuickSession(false)}
          onLogErrors={logErrors}
          onDeferVoice={(sentence, translationEs, tipEs) =>
            addToVoiceQueue({
              sentence,
              translationEs,
              contextTagEs: 'Sesión rápida',
              tipEs,
              level: state.currentLevel,
            })
          }
          onComplete={recordSessionCompletion}
        />
      )}

      <DictionaryModal
        isOpen={showDictionary}
        onClose={() => setShowDictionary(false)}
        initialQuery={dictionaryInitialQuery}
        onConsumeInitialQuery={() => setDictionaryInitialQuery(null)}
        userLevel={state.currentLevel}
        contextMode={state.preferences.contextMode}
        accent={state.preferences.accent}
        speechSpeed={state.preferences.speechSpeed}
        savedFlashcardFronts={savedFlashcardFronts}
        queuedVoiceSentences={queuedVoiceSentences}
        onAddFlashcard={(card) => addSRSCard({ ...card, source: 'custom' })}
        onDeferVoice={addToVoiceQueue}
      />
    </AppShell>
  );
}
