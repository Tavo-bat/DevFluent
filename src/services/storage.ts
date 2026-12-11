import { getInitialSRSCards } from '../data/curriculum';
import type { SRSCard, UserProgressState } from '../types';

const STORAGE_KEY = 'devfluent_progress_v1';

export function isUntouchedSeedDeck(cards: SRSCard[]): boolean {
  if (!Array.isArray(cards) || cards.length === 0) return false;
  return cards.every(
    (card) =>
      card.source === 'curated' &&
      card.id.startsWith('seed-') &&
      card.repetitions === 0 &&
      !card.lastReviewedAt
  );
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDefaultState(): UserProgressState {
  return {
    version: 1,
    currentLevel: 'A1',
    placementCompleted: false,
    masteredTopicIds: [],
    learnedVocabWords: [],
    topicScores: {},
    streakDays: 0,
    lastActiveDate: null,
    sessionsCompleted: 0,
    errorJournal: [],
    srsCards: getInitialSRSCards('A1', false),
    voiceQueue: [],
    recentPrompts: [],
    preferences: {
      theme: 'dark',
      contextMode: 'mixed',
      silentMode: false,
      accent: 'en-US',
      speechSpeed: 'normal',
      autoPlayRoleplay: true,
    },
  };
}

export function loadProgress(): UserProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<UserProgressState>;
    const defaults = getDefaultState();
    const placementCompleted = Boolean(parsed.placementCompleted);
    const masteredTopicIds = Array.isArray(parsed.masteredTopicIds) ? parsed.masteredTopicIds : [];
    const sessionsCompleted = typeof parsed.sessionsCompleted === 'number' ? parsed.sessionsCompleted : 0;

    // Migrate untouched legacy default (A2 without completing placement test) back to A1 base
    const resolvedLevel =
      !placementCompleted && parsed.currentLevel === 'A2' && masteredTopicIds.length === 0 && sessionsCompleted === 0
        ? 'A1'
        : parsed.currentLevel || defaults.currentLevel;

    let resolvedSrsCards: SRSCard[];
    if (Array.isArray(parsed.srsCards) && parsed.srsCards.length > 0) {
      // If user has never touched/reviewed/customized the starter seed deck and is unset or A1, align starter cards to A1
      if ((!placementCompleted || resolvedLevel === 'A1') && isUntouchedSeedDeck(parsed.srsCards)) {
        resolvedSrsCards = getInitialSRSCards('A1', placementCompleted);
      } else {
        resolvedSrsCards = parsed.srsCards;
      }
    } else {
      resolvedSrsCards = getInitialSRSCards(resolvedLevel, placementCompleted);
    }

    return {
      ...defaults,
      ...parsed,
      currentLevel: resolvedLevel,
      placementCompleted,
      preferences: {
        ...defaults.preferences,
        ...(parsed.preferences || {}),
      },
      srsCards: resolvedSrsCards,
      errorJournal: Array.isArray(parsed.errorJournal) ? parsed.errorJournal : [],
      voiceQueue: Array.isArray(parsed.voiceQueue) ? parsed.voiceQueue : [],
      masteredTopicIds,
      learnedVocabWords: Array.isArray(parsed.learnedVocabWords) ? parsed.learnedVocabWords : [],
      recentPrompts: Array.isArray(parsed.recentPrompts) ? parsed.recentPrompts.slice(0, 40) : [],
      topicScores: parsed.topicScores && typeof parsed.topicScores === 'object' ? parsed.topicScores : {},
    };
  } catch {
    return getDefaultState();
  }
}

export function saveProgress(state: UserProgressState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Error guardando progreso en localStorage:', err);
  }
}

export function computeUpdatedStreak(
  currentStreak: number,
  lastActiveDate: string | null
): { streakDays: number; lastActiveDate: string } {
  const today = getTodayISO();
  if (lastActiveDate === today) {
    return { streakDays: Math.max(1, currentStreak), lastActiveDate: today };
  }
  if (!lastActiveDate) {
    return { streakDays: 1, lastActiveDate: today };
  }

  const prev = new Date(`${lastActiveDate}T00:00:00`);
  const curr = new Date(`${today}T00:00:00`);
  const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    return { streakDays: currentStreak + 1, lastActiveDate: today };
  }
  return { streakDays: 1, lastActiveDate: today };
}

export type SRSRating = 'hard' | 'good' | 'mastered';

export function scheduleSRSCard(card: SRSCard, rating: SRSRating): SRSCard {
  const now = Date.now();
  const DAY_MS = 24 * 60 * 60 * 1000;

  if (rating === 'hard') {
    // Repeat soon (10 minutes)
    return {
      ...card,
      intervalDays: 0,
      repetitions: 0,
      lastReviewedAt: now,
      nextReviewAt: now + 10 * 60 * 1000,
    };
  }

  if (rating === 'good') {
    return {
      ...card,
      intervalDays: 3,
      repetitions: card.repetitions + 1,
      lastReviewedAt: now,
      nextReviewAt: now + 3 * DAY_MS,
    };
  }

  // mastered: 7+ days scaling up
  const nextDays = card.intervalDays >= 7 ? Math.min(30, Math.round(card.intervalDays * 2)) : 7;
  return {
    ...card,
    intervalDays: nextDays,
    repetitions: card.repetitions + 1,
    lastReviewedAt: now,
    nextReviewAt: now + nextDays * DAY_MS,
  };
}

export function validateImportedProgress(raw: unknown): UserProgressState | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const validLevels = ['A1', 'A2', 'B1', 'B2', 'C1'];
  if (!validLevels.includes(String(obj.currentLevel))) return null;

  const defaults = getDefaultState();
  return {
    ...defaults,
    ...(obj as Partial<UserProgressState>),
    version: 1,
    preferences: {
      ...defaults.preferences,
      ...((obj.preferences as Partial<UserProgressState['preferences']>) || {}),
    },
    masteredTopicIds: Array.isArray(obj.masteredTopicIds) ? (obj.masteredTopicIds as string[]) : [],
    learnedVocabWords: Array.isArray(obj.learnedVocabWords) ? (obj.learnedVocabWords as string[]) : [],
    errorJournal: Array.isArray(obj.errorJournal) ? (obj.errorJournal as UserProgressState['errorJournal']) : [],
    srsCards: Array.isArray(obj.srsCards) ? (obj.srsCards as UserProgressState['srsCards']) : defaults.srsCards,
    voiceQueue: Array.isArray(obj.voiceQueue) ? (obj.voiceQueue as UserProgressState['voiceQueue']) : [],
    recentPrompts: Array.isArray(obj.recentPrompts) ? (obj.recentPrompts as string[]).slice(0, 40) : [],
    topicScores: obj.topicScores && typeof obj.topicScores === 'object' ? (obj.topicScores as Record<string, number>) : {},
  };
}
