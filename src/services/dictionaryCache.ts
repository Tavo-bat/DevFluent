import type { DictionaryEntry } from '../types';

const DICTIONARY_CACHE_KEY = 'devfluent_dictionary_cache_v2';
const LEGACY_DICTIONARY_CACHE_KEY = 'devfluent_dictionary_cache_v1';
const CACHE_SCHEMA_VERSION = 2;
const MAX_CACHED_QUERIES = 50;

export interface CachedDictionaryRecord {
  key: string;
  query: string;
  entry: DictionaryEntry;
  updatedAt: number;
}

export interface DictionaryHistoryItem {
  key: string;
  query: string;
  term: string;
  meaningEs: string;
  cefrLevel: DictionaryEntry['cefrLevel'];
  updatedAt: number;
}

interface DictionaryCacheStore {
  version: number;
  records: CachedDictionaryRecord[];
}

export function normalizeDictionaryQuery(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}

function readStore(): DictionaryCacheStore {
  if (typeof window === 'undefined') {
    return { version: CACHE_SCHEMA_VERSION, records: [] };
  }
  try {
    // Clean up legacy v1 dictionary cache so old buggy entries cannot resurface
    if (window.localStorage.getItem(LEGACY_DICTIONARY_CACHE_KEY)) {
      window.localStorage.removeItem(LEGACY_DICTIONARY_CACHE_KEY);
    }
    const raw = window.localStorage.getItem(DICTIONARY_CACHE_KEY);
    if (!raw) return { version: CACHE_SCHEMA_VERSION, records: [] };
    const parsed = JSON.parse(raw) as Partial<DictionaryCacheStore>;
    if (!parsed || parsed.version !== CACHE_SCHEMA_VERSION || !Array.isArray(parsed.records)) {
      return { version: CACHE_SCHEMA_VERSION, records: [] };
    }
    const validRecords = parsed.records.filter(
      (item): item is CachedDictionaryRecord =>
        Boolean(
          item &&
            typeof item.key === 'string' &&
            typeof item.query === 'string' &&
            item.entry &&
            typeof item.entry.term === 'string' &&
            Array.isArray(item.entry.senses)
        )
    );
    return { version: CACHE_SCHEMA_VERSION, records: validRecords.slice(0, MAX_CACHED_QUERIES) };
  } catch {
    return { version: CACHE_SCHEMA_VERSION, records: [] };
  }
}

function writeStore(store: DictionaryCacheStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      DICTIONARY_CACHE_KEY,
      JSON.stringify({
        version: CACHE_SCHEMA_VERSION,
        records: store.records.slice(0, MAX_CACHED_QUERIES),
      })
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getCachedDictionaryEntry(query: string): DictionaryEntry | null {
  const normalized = normalizeDictionaryQuery(query);
  if (!normalized) return null;

  const store = readStore();
  const matchIndex = store.records.findIndex(
    (rec) =>
      rec.key === normalized || normalizeDictionaryQuery(rec.entry.term) === normalized
  );
  if (matchIndex === -1) return null;

  const matched = store.records[matchIndex];
  const updatedRecord: CachedDictionaryRecord = {
    ...matched,
    updatedAt: Date.now(),
  };
  const nextRecords = [
    updatedRecord,
    ...store.records.slice(0, matchIndex),
    ...store.records.slice(matchIndex + 1),
  ];
  writeStore({ version: CACHE_SCHEMA_VERSION, records: nextRecords });
  return matched.entry;
}

export function saveCachedDictionaryEntry(query: string, entry: DictionaryEntry): void {
  const normalizedQuery = normalizeDictionaryQuery(query);
  const normalizedTerm = normalizeDictionaryQuery(entry.term);
  const key = normalizedQuery || normalizedTerm;
  if (!key) return;

  const store = readStore();
  const filtered = store.records.filter(
    (rec) => rec.key !== key && normalizeDictionaryQuery(rec.entry.term) !== normalizedTerm
  );

  const nextRecords: CachedDictionaryRecord[] = [
    {
      key,
      query: query.trim() || entry.term,
      entry,
      updatedAt: Date.now(),
    },
    ...filtered,
  ].slice(0, MAX_CACHED_QUERIES);

  writeStore({ version: CACHE_SCHEMA_VERSION, records: nextRecords });
}

export function getDictionaryHistory(limit = 12): DictionaryHistoryItem[] {
  const store = readStore();
  return store.records.slice(0, limit).map((rec) => ({
    key: rec.key,
    query: rec.query,
    term: rec.entry.term,
    meaningEs: rec.entry.senses[0]?.meaningEs || '',
    cefrLevel: rec.entry.cefrLevel,
    updatedAt: rec.updatedAt,
  }));
}

export function clearDictionaryHistory(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(DICTIONARY_CACHE_KEY);
  } catch {
    // Ignore storage errors
  }
}
