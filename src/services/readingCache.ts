import type { CEFRLevel, ReadingPassage } from '../types';

const READING_CACHE_KEY = 'devfluent_reading_cache_v1';
const MAX_CACHED_READINGS = 25;

function readStore(): ReadingPassage[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(READING_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ReadingPassage =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.bodyEn === 'string' &&
        Array.isArray(item.questions)
    );
  } catch {
    return [];
  }
}

function writeStore(items: ReadingPassage[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(READING_CACHE_KEY, JSON.stringify(items.slice(0, MAX_CACHED_READINGS)));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getCachedReadings(level?: CEFRLevel): ReadingPassage[] {
  const all = readStore();
  if (!level) return all;
  return all.filter((item) => item.level === level);
}

export function saveCachedReading(passage: ReadingPassage): ReadingPassage[] {
  const current = readStore();
  const deduped = current.filter((item) => item.id !== passage.id);
  const next = [{ ...passage, isAiGenerated: true }, ...deduped].slice(0, MAX_CACHED_READINGS);
  writeStore(next);
  return next;
}
