import { useCallback, useEffect, useState } from 'react';
import { getInitialSRSCards } from '../data/curriculum';
import {
  computeUpdatedStreak,
  getDefaultState,
  isUntouchedSeedDeck,
  loadProgress,
  saveProgress,
  scheduleSRSCard,
  type SRSRating,
} from '../services/storage';
import type {
  CEFRLevel,
  ContextMode,
  ErrorCategory,
  ErrorEntry,
  PendingVoiceItem,
  SRSCard,
  UserPreferences,
  UserProgressState,
} from '../types';

export function useAppProgress() {
  const [state, setState] = useState<UserProgressState>(() => loadProgress());

  useEffect(() => {
    saveProgress(state);
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', state.preferences.theme === 'dark' ? '#0b1120' : '#f8fafc');
    }
  }, [state.preferences.theme]);

  const updatePreferences = useCallback((partial: Partial<UserPreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...partial },
    }));
  }, []);

  const setContextMode = useCallback((contextMode: ContextMode) => {
    updatePreferences({ contextMode });
  }, [updatePreferences]);

  const toggleSilentMode = useCallback(() => {
    setState((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        silentMode: !prev.preferences.silentMode,
      },
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        theme: prev.preferences.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  const setLevel = useCallback((level: CEFRLevel, summaryEs?: string) => {
    setState((prev) => ({
      ...prev,
      currentLevel: level,
      placementCompleted: true,
      placementSummaryEs: summaryEs ?? prev.placementSummaryEs,
      srsCards: isUntouchedSeedDeck(prev.srsCards)
        ? getInitialSRSCards(level, true)
        : prev.srsCards,
    }));
  }, []);

  const toggleLearnedVocab = useCallback((word: string) => {
    const clean = word.trim();
    if (!clean) return;
    setState((prev) => {
      const current = prev.learnedVocabWords || [];
      const exists = current.some((w) => w.toLowerCase() === clean.toLowerCase());
      return {
        ...prev,
        learnedVocabWords: exists
          ? current.filter((w) => w.toLowerCase() !== clean.toLowerCase())
          : [clean, ...current],
      };
    });
  }, []);

  const recordSessionCompletion = useCallback((promptsUsed: string[] = []) => {
    setState((prev) => {
      const streak = computeUpdatedStreak(prev.streakDays, prev.lastActiveDate);
      const mergedPrompts = [...promptsUsed, ...prev.recentPrompts]
        .filter((v, i, arr) => v && arr.indexOf(v) === i)
        .slice(0, 40);

      return {
        ...prev,
        streakDays: streak.streakDays,
        lastActiveDate: streak.lastActiveDate,
        sessionsCompleted: prev.sessionsCompleted + 1,
        recentPrompts: mergedPrompts,
      };
    });
  }, []);

  const recordTopicValidation = useCallback((topicId: string, scorePercent: number) => {
    setState((prev) => {
      const streak = computeUpdatedStreak(prev.streakDays, prev.lastActiveDate);
      const bestScore = Math.max(prev.topicScores[topicId] ?? 0, scorePercent);
      const isMastered = scorePercent >= 80 || prev.masteredTopicIds.includes(topicId);
      const masteredTopicIds = isMastered
        ? Array.from(new Set([...prev.masteredTopicIds, topicId]))
        : prev.masteredTopicIds;

      return {
        ...prev,
        streakDays: streak.streakDays,
        lastActiveDate: streak.lastActiveDate,
        sessionsCompleted: prev.sessionsCompleted + 1,
        masteredTopicIds,
        topicScores: {
          ...prev.topicScores,
          [topicId]: bestScore,
        },
      };
    });
  }, []);

  const logErrors = useCallback(
    (
      entries: Array<{
        category: ErrorCategory;
        original: string;
        correction: string;
        explanationEs: string;
        sourceModule: string;
      }>
    ) => {
      if (entries.length === 0) return;
      setState((prev) => {
        const nowIso = new Date().toISOString();
        const newItems: ErrorEntry[] = entries
          .filter((e) => String(e.original ?? '').trim() || String(e.correction ?? '').trim())
          .map((e, idx) => ({
            id: `err-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
            category: e.category,
            original: String(e.original ?? '').trim(),
            correction: String(e.correction ?? '').trim(),
            explanationEs: String(e.explanationEs ?? '').trim(),
            sourceModule: e.sourceModule,
            createdAt: nowIso,
            resolved: false,
            addedToSrs: false,
          }));

        return {
          ...prev,
          errorJournal: [...newItems, ...prev.errorJournal].slice(0, 200),
        };
      });
    },
    []
  );

  const toggleErrorResolved = useCallback((errorId: string) => {
    setState((prev) => ({
      ...prev,
      errorJournal: prev.errorJournal.map((item) =>
        item.id === errorId ? { ...item, resolved: !item.resolved } : item
      ),
    }));
  }, []);

  const addSRSCard = useCallback(
    (card: {
      front: string;
      back: string;
      example: string;
      level?: CEFRLevel;
      contextTag?: string;
      source?: 'curated' | 'error' | 'custom';
      fromErrorId?: string;
    }) => {
      setState((prev) => {
        const safeFront = String(card.front ?? '').trim();
        const safeBack = String(card.back ?? '').trim();
        const safeExample = String(card.example ?? '').trim();
        if (!safeFront) return prev;
        const exists = prev.srsCards.some(
          (c) => c.front.toLowerCase() === safeFront.toLowerCase()
        );
        const newCard: SRSCard = {
          id: `srs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          front: safeFront,
          back: safeBack,
          example: safeExample,
          level: card.level || prev.currentLevel,
          contextTag: card.contextTag || 'Personal',
          intervalDays: 0,
          repetitions: 0,
          nextReviewAt: Date.now(),
          source: card.source || 'custom',
        };

        return {
          ...prev,
          srsCards: exists ? prev.srsCards : [newCard, ...prev.srsCards],
          errorJournal: card.fromErrorId
            ? prev.errorJournal.map((e) =>
                e.id === card.fromErrorId ? { ...e, addedToSrs: true } : e
              )
            : prev.errorJournal,
        };
      });
    },
    []
  );

  const reviewSRSCard = useCallback((cardId: string, rating: SRSRating) => {
    setState((prev) => {
      const streak = computeUpdatedStreak(prev.streakDays, prev.lastActiveDate);
      return {
        ...prev,
        streakDays: streak.streakDays,
        lastActiveDate: streak.lastActiveDate,
        srsCards: prev.srsCards.map((c) => (c.id === cardId ? scheduleSRSCard(c, rating) : c)),
      };
    });
  }, []);

  const deleteSRSCard = useCallback((cardId: string) => {
    setState((prev) => ({
      ...prev,
      srsCards: prev.srsCards.filter((c) => c.id !== cardId),
    }));
  }, []);

  const addToVoiceQueue = useCallback(
    (item: Omit<PendingVoiceItem, 'id' | 'addedAt'>) => {
      setState((prev) => {
        const exists = prev.voiceQueue.some(
          (q) => q.sentence.toLowerCase() === item.sentence.trim().toLowerCase()
        );
        if (exists) return prev;
        const entry: PendingVoiceItem = {
          ...item,
          id: `vq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          addedAt: new Date().toISOString(),
        };
        return {
          ...prev,
          voiceQueue: [entry, ...prev.voiceQueue],
        };
      });
    },
    []
  );

  const removeFromVoiceQueue = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      voiceQueue: prev.voiceQueue.filter((q) => q.id !== id),
    }));
  }, []);

  const replaceState = useCallback((next: UserProgressState) => {
    setState(next);
  }, []);

  const resetProgress = useCallback(() => {
    const fresh = getDefaultState();
    fresh.preferences = state.preferences;
    setState(fresh);
  }, [state.preferences]);

  return {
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
  };
}
