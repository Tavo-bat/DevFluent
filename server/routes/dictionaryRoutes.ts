import type { Express, Request, Response } from 'express';
import {
  generateStructured,
  handleApiError,
  MODEL_FLASH,
  MODEL_LITE,
} from '../ai/geminiClient.ts';
import {
  buildDictionarySystemInstruction,
  buildDictionaryUserPrompt,
  DICTIONARY_RESPONSE_SCHEMA,
  normalizeDictionaryFocus,
} from '../prompts/dictionaryPrompts.ts';

type ValidLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
type ValidRegister = 'cotidiano' | 'tech' | 'formal' | 'informal';

interface RawForms {
  type?: string;
  isIrregular?: boolean | null;
  base?: string | null;
  past?: string | null;
  participle?: string | null;
  gerund?: string | null;
  thirdPerson?: string | null;
  items?: Array<{ label?: string; value?: string }> | null;
}

interface RawDictionaryPayload {
  term?: string;
  detectedLang?: string;
  partOfSpeech?: string;
  cefrLevel?: string;
  ipa?: { us?: string; uk?: string };
  pronunciationTip?: string;
  falseFriendAlert?: string | null;
  usagePattern?: string | null;
  forms?: RawForms | null;
  senses?: Array<{
    meaningEs?: string;
    nuance?: string;
    register?: string;
    exampleEn?: string;
    exampleEs?: string;
  }>;
  examples?: {
    everyday?: { en?: string; es?: string };
    tech?: { en?: string; es?: string } | null;
  };
  collocations?: Array<{ phrase?: string; meaningEs?: string }>;
  wordFamily?: Array<{ word?: string; partOfSpeechEs?: string; meaningEs?: string }>;
  related?: Array<{ term?: string; noteEs?: string }>;
}

const VALID_LEVELS = new Set<ValidLevel>(['A1', 'A2', 'B1', 'B2', 'C1']);
const VALID_REGISTERS = new Set<ValidRegister>(['cotidiano', 'tech', 'formal', 'informal']);

function cleanOptionalText(val: unknown): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!trimmed || /^(null|none|n\/a|ninguno|no aplica|-)$/i.test(trimmed)) {
    return null;
  }
  return trimmed;
}

function deriveGerund(baseVerb: string): string {
  const parts = baseVerb.trim().split(/\s+/);
  const head = parts[0] || '';
  if (!head) return '';
  const tail = parts.slice(1).join(' ');
  let ing = `${head}ing`;
  if (/ie$/i.test(head)) {
    ing = `${head.slice(0, -2)}ying`;
  } else if (/[^e]e$/i.test(head) && head.length > 2) {
    ing = `${head.slice(0, -1)}ing`;
  }
  return tail ? `${ing} ${tail}` : ing;
}

function deriveThirdPerson(baseVerb: string): string {
  const parts = baseVerb.trim().split(/\s+/);
  const head = parts[0] || '';
  if (!head) return '';
  const tail = parts.slice(1).join(' ');
  let third = `${head}s`;
  if (/(?:s|sh|ch|x|z|o)$/i.test(head)) {
    third = `${head}es`;
  } else if (/[^aeiou]y$/i.test(head)) {
    third = `${head.slice(0, -1)}ies`;
  }
  return tail ? `${third} ${tail}` : third;
}

function deriveRegularPast(baseVerb: string): string {
  const parts = baseVerb.trim().split(/\s+/);
  const head = parts[0] || '';
  if (!head) return '';
  const tail = parts.slice(1).join(' ');
  let ed = `${head}ed`;
  if (/e$/i.test(head)) {
    ed = `${head}d`;
  } else if (/[^aeiou]y$/i.test(head)) {
    ed = `${head.slice(0, -1)}ied`;
  }
  return tail ? `${ed} ${tail}` : ed;
}

const IRREGULAR_VERB_FORMS: Record<string, { past: string; participle: string }> = {
  arise: { past: 'arose', participle: 'arisen' },
  awake: { past: 'awoke', participle: 'awoken' },
  be: { past: 'was / were', participle: 'been' },
  bear: { past: 'bore', participle: 'borne' },
  beat: { past: 'beat', participle: 'beaten' },
  become: { past: 'became', participle: 'become' },
  begin: { past: 'began', participle: 'begun' },
  bite: { past: 'bit', participle: 'bitten' },
  blow: { past: 'blew', participle: 'blown' },
  break: { past: 'broke', participle: 'broken' },
  choose: { past: 'chose', participle: 'chosen' },
  come: { past: 'came', participle: 'come' },
  do: { past: 'did', participle: 'done' },
  draw: { past: 'drew', participle: 'drawn' },
  drink: { past: 'drank', participle: 'drunk' },
  drive: { past: 'drove', participle: 'driven' },
  eat: { past: 'ate', participle: 'eaten' },
  fall: { past: 'fell', participle: 'fallen' },
  fly: { past: 'flew', participle: 'flown' },
  forbid: { past: 'forbade', participle: 'forbidden' },
  forget: { past: 'forgot', participle: 'forgotten' },
  forgive: { past: 'forgave', participle: 'forgiven' },
  freeze: { past: 'froze', participle: 'frozen' },
  get: { past: 'got', participle: 'gotten / got' },
  give: { past: 'gave', participle: 'given' },
  go: { past: 'went', participle: 'gone' },
  grow: { past: 'grew', participle: 'grown' },
  hide: { past: 'hid', participle: 'hidden' },
  know: { past: 'knew', participle: 'known' },
  lie: { past: 'lay', participle: 'lain' },
  mistake: { past: 'mistook', participle: 'mistaken' },
  overcome: { past: 'overcame', participle: 'overcome' },
  overtake: { past: 'overtook', participle: 'overtaken' },
  overwrite: { past: 'overwrote', participle: 'overwritten' },
  rewrite: { past: 'rewrote', participle: 'rewritten' },
  ride: { past: 'rode', participle: 'ridden' },
  ring: { past: 'rang', participle: 'rung' },
  rise: { past: 'rose', participle: 'risen' },
  run: { past: 'ran', participle: 'run' },
  see: { past: 'saw', participle: 'seen' },
  shake: { past: 'shook', participle: 'shaken' },
  show: { past: 'showed', participle: 'shown' },
  shrink: { past: 'shrank', participle: 'shrunk' },
  sing: { past: 'sang', participle: 'sung' },
  sink: { past: 'sank', participle: 'sunk' },
  speak: { past: 'spoke', participle: 'spoken' },
  spring: { past: 'sprang', participle: 'sprung' },
  steal: { past: 'stole', participle: 'stolen' },
  swear: { past: 'swore', participle: 'sworn' },
  swim: { past: 'swam', participle: 'swum' },
  take: { past: 'took', participle: 'taken' },
  tear: { past: 'tore', participle: 'torn' },
  throw: { past: 'threw', participle: 'thrown' },
  undergo: { past: 'underwent', participle: 'undergone' },
  undertake: { past: 'undertook', participle: 'undertaken' },
  undo: { past: 'undid', participle: 'undone' },
  wake: { past: 'woke', participle: 'woken' },
  wear: { past: 'wore', participle: 'worn' },
  withdraw: { past: 'withdrew', participle: 'withdrawn' },
  write: { past: 'wrote', participle: 'written' },
};

function lookupKnownIrregular(baseVerb: string): { past: string; participle: string } | null {
  const parts = baseVerb.trim().split(/\s+/);
  const head = (parts[0] || '').toLowerCase();
  const known = IRREGULAR_VERB_FORMS[head];
  if (!known) return null;
  const tail = parts.slice(1).join(' ');
  return {
    past: tail ? `${known.past} ${tail}` : known.past,
    participle: tail ? `${known.participle} ${tail}` : known.participle,
  };
}

function normalizeForms(raw: RawForms | null | undefined, fallbackTerm: string) {
  if (!raw || typeof raw !== 'object') return null;
  if (raw.type === 'verb') {
    const base = (raw.base || fallbackTerm || '').trim();
    if (!base) return null;
    const knownIrregular = lookupKnownIrregular(base);
    const past = knownIrregular?.past || (raw.past || '').trim() || deriveRegularPast(base);
    const participle =
      knownIrregular?.participle || (raw.participle || '').trim() || past;
    const gerund = (raw.gerund || '').trim() || deriveGerund(base);
    const thirdPerson = (raw.thirdPerson || '').trim() || deriveThirdPerson(base);
    return {
      type: 'verb' as const,
      isIrregular: Boolean(knownIrregular || raw.isIrregular),
      base,
      past,
      participle,
      gerund,
      thirdPerson,
    };
  }
  if (raw.type === 'other' && Array.isArray(raw.items)) {
    const items = raw.items
      .map((item) => ({
        label: (item?.label || '').trim(),
        value: (item?.value || '').trim(),
      }))
      .filter((item) => item.label.length > 0 && item.value.length > 0)
      .slice(0, 6);
    if (items.length === 0) return null;
    return {
      type: 'other' as const,
      items,
    };
  }
  return null;
}

const PART_OF_SPEECH_ES_MAP: Record<string, string> = {
  noun: 'sustantivo',
  verb: 'verbo',
  'irregular verb': 'verbo irregular',
  'regular verb': 'verbo regular',
  adjective: 'adjetivo',
  adverb: 'adverbio',
  preposition: 'preposición',
  conjunction: 'conjunción',
  pronoun: 'pronombre',
  interjection: 'interjección',
  idiom: 'modismo',
  expression: 'expresión',
  phrase: 'expresión',
  determiner: 'determinante',
};

function normalizePartOfSpeechEs(raw: unknown): string {
  const cleaned = typeof raw === 'string' ? raw.trim() : '';
  if (!cleaned) return 'expresión';
  const mapped = PART_OF_SPEECH_ES_MAP[cleaned.toLowerCase()];
  return mapped || cleaned;
}

function normalizeDictionaryResponse(raw: RawDictionaryPayload, fallbackQuery: string) {
  const term = (raw.term || fallbackQuery).trim();
  const detectedLang = raw.detectedLang === 'es' ? ('es' as const) : ('en' as const);
  const cefrLevel: ValidLevel = VALID_LEVELS.has(raw.cefrLevel as ValidLevel)
    ? (raw.cefrLevel as ValidLevel)
    : 'B1';
  const ipaUs = (raw.ipa?.us || '').trim();
  const ipaUk = (raw.ipa?.uk || ipaUs).trim();

  const senses = Array.isArray(raw.senses)
    ? raw.senses
        .map((s) => ({
          meaningEs: (s?.meaningEs || '').trim(),
          nuance: (s?.nuance || '').trim(),
          register: VALID_REGISTERS.has(s?.register as ValidRegister)
            ? (s.register as ValidRegister)
            : ('cotidiano' as const),
          exampleEn: (s?.exampleEn || '').trim(),
          exampleEs: (s?.exampleEs || '').trim(),
        }))
        .filter((s) => s.meaningEs.length > 0 && s.exampleEn.length > 0)
        .slice(0, 4)
    : [];

  const everydayEn = (raw.examples?.everyday?.en || senses[0]?.exampleEn || '').trim();
  const everydayEs = (raw.examples?.everyday?.es || senses[0]?.exampleEs || '').trim();
  const techEn = (raw.examples?.tech?.en || '').trim();
  const techEs = (raw.examples?.tech?.es || '').trim();

  const collocations = Array.isArray(raw.collocations)
    ? raw.collocations
        .map((c) => ({
          phrase: (c?.phrase || '').trim(),
          meaningEs: (c?.meaningEs || '').trim(),
        }))
        .filter((c) => c.phrase.length > 0 && c.meaningEs.length > 0)
        .slice(0, 5)
    : [];

  const wordFamily = Array.isArray(raw.wordFamily)
    ? raw.wordFamily
        .map((w) => ({
          word: (w?.word || '').trim(),
          partOfSpeechEs: normalizePartOfSpeechEs(w?.partOfSpeechEs),
          meaningEs: (w?.meaningEs || '').trim(),
        }))
        .filter((w) => w.word.length > 0 && w.meaningEs.length > 0)
        .slice(0, 4)
    : [];

  const related = Array.isArray(raw.related)
    ? raw.related
        .map((r) => ({
          term: (r?.term || '').trim(),
          noteEs: (r?.noteEs || '').trim(),
        }))
        .filter((r) => r.term.length > 0 && r.noteEs.length > 0)
        .slice(0, 4)
    : [];

  return {
    term,
    detectedLang,
    partOfSpeech: normalizePartOfSpeechEs(raw.partOfSpeech),
    cefrLevel,
    ipa: {
      us: ipaUs || `/${term}/`,
      uk: ipaUk || ipaUs || `/${term}/`,
    },
    pronunciationTip: (raw.pronunciationTip || '').trim(),
    falseFriendAlert: cleanOptionalText(raw.falseFriendAlert),
    usagePattern: cleanOptionalText(raw.usagePattern),
    forms: normalizeForms(raw.forms, term),
    senses,
    examples: {
      everyday: {
        en: everydayEn,
        es: everydayEs,
      },
      tech: techEn && techEs ? { en: techEn, es: techEs } : null,
    },
    collocations,
    wordFamily,
    related,
  };
}

export function registerDictionaryRoutes(app: Express) {
  app.post(['/api/dictionary', '/dictionary'], async (req: Request, res: Response) => {
    try {
      const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
      if (!rawQuery) {
        return res.status(400).json({
          ok: false,
          errorCode: 400,
          error: 'Escribe una palabra o expresión en inglés o español para buscar.',
        });
      }

      if (rawQuery.length > 120) {
        return res.status(400).json({
          ok: false,
          errorCode: 400,
          error: 'La búsqueda es demasiado larga. Prueba con una palabra o expresión corta.',
        });
      }

      const rawLevel = typeof req.body?.userLevel === 'string' ? req.body.userLevel.toUpperCase() : 'B1';
      const userLevel: ValidLevel = VALID_LEVELS.has(rawLevel as ValidLevel)
        ? (rawLevel as ValidLevel)
        : 'B1';
      const focus = normalizeDictionaryFocus(req.body?.focus);

      const result = await generateStructured<RawDictionaryPayload>({
        model: MODEL_LITE,
        fallbackModel: MODEL_FLASH,
        systemInstruction: buildDictionarySystemInstruction(userLevel, focus),
        contents: buildDictionaryUserPrompt(rawQuery, userLevel, focus),
        responseSchema: DICTIONARY_RESPONSE_SCHEMA,
      });

      const normalized = normalizeDictionaryResponse(result.data, rawQuery);
      return res.json({
        ...normalized,
        modelUsed: result.modelUsed,
      });
    } catch (err) {
      return handleApiError(res, err);
    }
  });
}
