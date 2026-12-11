import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  BookOpen,
  Check,
  CheckCircle2,
  Dumbbell,
  Loader2,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { CEFR_LEVELS } from '../../data/curriculum';
import {
  CURATED_VOCABULARY,
  VOCAB_CATEGORIES,
  type VocabCategory,
  type VocabItem,
} from '../../data/vocabulary';
import { aiApi } from '../../services/api';
import { speakEnglish } from '../../services/speech';
import type {
  AccentPreference,
  CEFRLevel,
  ContextMode,
  ErrorCategory,
  GeneratedVocabWord,
  SpeechSpeed,
} from '../../types';

export type VocabCategoryFilter = 'all' | VocabCategory;

interface VocabularyLabProps {
  level: CEFRLevel;
  selectedLevel?: CEFRLevel;
  onChangeSelectedLevel?: (level: CEFRLevel) => void;
  category?: VocabCategoryFilter;
  onChangeCategory?: (category: VocabCategoryFilter) => void;
  contextMode: ContextMode;
  silentMode: boolean;
  accent: AccentPreference;
  speechSpeed: SpeechSpeed;
  learnedWords: string[];
  savedFlashcardFronts: string[];
  onOpenDictionary?: (query: string) => void;
  onToggleLearnedWord: (word: string) => void;
  onAddFlashcard: (card: {
    front: string;
    back: string;
    example: string;
    contextTag: string;
    level?: CEFRLevel;
  }) => void;
  onLogErrors: (
    entries: Array<{
      category: ErrorCategory;
      original: string;
      correction: string;
      explanationEs: string;
      sourceModule: string;
    }>
  ) => void;
  onSessionComplete: (prompts: string[]) => void;
}

type DrillType = 'context_choice' | 'meaning_choice' | 'write_word';

interface VocabDrillItem {
  id: string;
  wordItem: VocabItem;
  drillType: DrillType;
  promptEn?: string;
  promptEs: string;
  options?: string[];
  correctAnswer: string;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function blankWordInSentence(sentence: string, word: string): string {
  const regex = new RegExp(`\\b${escapeRegExp(word)}\\b`, 'i');
  if (regex.test(sentence)) {
    return sentence.replace(regex, '_____');
  }
  // Fallback for inflected verb/phrasal forms (e.g. figured out vs figure out)
  const firstToken = word.split(' ')[0];
  if (firstToken && firstToken.length >= 3) {
    const stem = firstToken.slice(0, Math.max(3, firstToken.length - 1));
    const looseRegex = new RegExp(`\\b${escapeRegExp(stem)}[a-z]*(?:\\s+${escapeRegExp(word.split(' ').slice(1).join(' '))})?\\b`, 'i');
    if (looseRegex.test(sentence)) {
      return sentence.replace(looseRegex, '_____');
    }
  }
  return `${sentence} (_____)`;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeAnswer(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:'"()]/g, '')
    .replace(/\s+/g, ' ');
}

export const VocabularyLab: React.FC<VocabularyLabProps> = ({
  level,
  selectedLevel: controlledLevel,
  onChangeSelectedLevel,
  category: controlledCategory,
  onChangeCategory,
  contextMode,
  silentMode,
  accent,
  speechSpeed,
  learnedWords,
  savedFlashcardFronts,
  onOpenDictionary,
  onToggleLearnedWord,
  onAddFlashcard,
  onLogErrors,
  onSessionComplete,
}) => {
  const [mode, setMode] = useState<'learn' | 'practice'>('learn');
  const [internalLevel, setInternalLevel] = useState<CEFRLevel>(level);
  const [internalCategory, setInternalCategory] = useState<VocabCategoryFilter>('all');
  const selectedLevel = controlledLevel ?? internalLevel;
  const setSelectedLevel = (next: CEFRLevel) => {
    setInternalLevel(next);
    onChangeSelectedLevel?.(next);
  };
  const category = controlledCategory ?? internalCategory;
  const setCategory = (next: VocabCategoryFilter) => {
    setInternalCategory(next);
    onChangeCategory?.(next);
  };
  const [aiWords, setAiWords] = useState<VocabItem[]>([]);
  const [loadingAi, setLoadingAi] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Practice drill state
  const [drills, setDrills] = useState<VocabDrillItem[]>([]);
  const [drillIndex, setDrillIndex] = useState(0);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [isCurrentCorrect, setIsCurrentCorrect] = useState(false);
  const [drillResults, setDrillResults] = useState<
    Array<{ item: VocabItem; isCorrect: boolean; userAnswer: string }>
  >([]);
  const [drillFinished, setDrillFinished] = useState(false);

  const normalizedLearned = useMemo(
    () => new Set(learnedWords.map((w) => w.toLowerCase())),
    [learnedWords]
  );
  const normalizedSaved = useMemo(
    () => new Set(savedFlashcardFronts.map((w) => w.toLowerCase())),
    [savedFlashcardFronts]
  );

  const visibleWords = useMemo(() => {
    const combined = [...aiWords, ...CURATED_VOCABULARY];
    const seen = new Set<string>();
    const deduped = combined.filter((item) => {
      const key = item.word.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    return deduped.filter((item) => {
      const matchesLevel = item.level === selectedLevel;
      const matchesCategory = category === 'all' || item.category === category;
      const matchesContext =
        contextMode === 'mixed' ||
        item.context === 'mixed' ||
        item.context === contextMode ||
        aiWords.some((a) => a.id === item.id);
      return matchesLevel && matchesCategory && matchesContext;
    });
  }, [aiWords, selectedLevel, category, contextMode]);

  const fallbackPool = useMemo(() => {
    // Ensure we always have enough words for distractors in quizzes
    const levelPool = [...aiWords, ...CURATED_VOCABULARY].filter(
      (item) => item.level === selectedLevel
    );
    return levelPool.length >= 4 ? levelPool : [...aiWords, ...CURATED_VOCABULARY];
  }, [aiWords, selectedLevel]);

  const handleGenerateMore = async () => {
    setLoadingAi(true);
    setError(null);
    try {
      const excludeWords = [...aiWords, ...CURATED_VOCABULARY]
        .filter((w) => w.level === selectedLevel)
        .map((w) => w.word);
      const res = await aiApi.generateVocabulary({
        level: selectedLevel,
        contextMode,
        category,
        excludeWords,
      });
      const mapped: VocabItem[] = (res.words || []).map((w: GeneratedVocabWord, idx: number) => ({
        id: w.id || `ai-vocab-${Date.now()}-${idx}`,
        word: w.word,
        phonetic: w.phonetic,
        pronunciationGuideEs: w.pronunciationGuideEs || '',
        partOfSpeechEs: w.partOfSpeechEs,
        meaningEs: w.meaningEs,
        usageNoteEs: w.usageNoteEs,
        exampleEn: w.exampleEn,
        exampleEs: w.exampleEs,
        level: selectedLevel,
        category: w.category || (category === 'all' ? 'everyday' : category),
        context: contextMode,
      }));
      setAiWords((prev) => [...mapped, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron generar nuevas palabras.');
    } finally {
      setLoadingAi(false);
    }
  };

  const startPracticeSession = (sourceWords?: VocabItem[]) => {
    const base = (sourceWords && sourceWords.length > 0 ? sourceWords : visibleWords);
    const workingPool = base.length >= 3 ? base : fallbackPool;
    const chosen = shuffleArray(workingPool).slice(0, Math.min(6, workingPool.length));

    const distractorPool = fallbackPool;

    const generatedDrills: VocabDrillItem[] = chosen.map((item, idx) => {
      const cycle: DrillType =
        idx % 3 === 0 ? 'context_choice' : idx % 3 === 1 ? 'meaning_choice' : 'write_word';

      if (cycle === 'context_choice') {
        const wrongOptions = shuffleArray(
          distractorPool.filter((d) => d.word.toLowerCase() !== item.word.toLowerCase())
        )
          .slice(0, 3)
          .map((d) => d.word);
        return {
          id: `drill-${item.id}-${idx}`,
          wordItem: item,
          drillType: 'context_choice',
          promptEn: blankWordInSentence(item.exampleEn, item.word),
          promptEs: item.exampleEs,
          options: shuffleArray([item.word, ...wrongOptions]),
          correctAnswer: item.word,
        };
      }

      if (cycle === 'meaning_choice') {
        const wrongMeanings = shuffleArray(
          distractorPool.filter((d) => d.word.toLowerCase() !== item.word.toLowerCase())
        )
          .slice(0, 3)
          .map((d) => d.meaningEs);
        return {
          id: `drill-${item.id}-${idx}`,
          wordItem: item,
          drillType: 'meaning_choice',
          promptEn: item.word,
          promptEs: 'Elige el significado correcto en español',
          options: shuffleArray([item.meaningEs, ...wrongMeanings]),
          correctAnswer: item.meaningEs,
        };
      }

      return {
        id: `drill-${item.id}-${idx}`,
        wordItem: item,
        drillType: 'write_word',
        promptEn: blankWordInSentence(item.exampleEn, item.word),
        promptEs: item.meaningEs,
        correctAnswer: item.word,
      };
    });

    setDrills(generatedDrills);
    setDrillIndex(0);
    setTypedAnswer('');
    setSelectedOption(null);
    setChecked(false);
    setIsCurrentCorrect(false);
    setDrillResults([]);
    setDrillFinished(false);
    setMode('practice');
  };

  const currentDrill = drills[drillIndex];

  const handleCheckDrill = () => {
    if (!currentDrill || checked) return;
    const rawUserAnswer =
      currentDrill.drillType === 'write_word' ? typedAnswer.trim() : selectedOption || '';
    if (!rawUserAnswer) return;

    const correct =
      normalizeAnswer(rawUserAnswer) === normalizeAnswer(currentDrill.correctAnswer);
    setIsCurrentCorrect(correct);
    setChecked(true);
    setDrillResults((prev) => [
      ...prev,
      { item: currentDrill.wordItem, isCorrect: correct, userAnswer: rawUserAnswer },
    ]);

    if (!silentMode) {
      speakEnglish(currentDrill.wordItem.exampleEn, accent, speechSpeed);
    }
  };

  const handleNextDrill = () => {
    if (drillIndex + 1 < drills.length) {
      setDrillIndex((i) => i + 1);
      setTypedAnswer('');
      setSelectedOption(null);
      setChecked(false);
      setIsCurrentCorrect(false);
    } else {
      setDrillFinished(true);
      const missed = drillResults.filter((r) => !r.isCorrect);
      if (missed.length > 0) {
        onLogErrors(
          missed.map((m) => ({
            category: 'vocabulary',
            original: m.userAnswer,
            correction: `${m.item.word} (${m.item.meaningEs})`,
            explanationEs: m.item.usageNoteEs,
            sourceModule: `Vocabulario ${selectedLevel}`,
          }))
        );
      }
      onSessionComplete(drills.map((d) => d.wordItem.word));
    }
  };

  const handleSaveWordToReview = (item: VocabItem) => {
    onAddFlashcard({
      front: item.word,
      back: `${item.meaningEs} — ${item.usageNoteEs}`,
      example: item.exampleEn,
      contextTag: `Vocabulario ${item.level}`,
      level: item.level,
    });
  };

  const correctCount = drillResults.filter((r) => r.isCorrect).length;
  const missedWords = drillResults.filter((r) => !r.isCorrect);

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Top Mode & Controls Bar (compact on mobile so cards appear immediately) */}
      <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-3 md:p-5 space-y-3 md:space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5 md:gap-4">
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setMode('learn')}
              className={`inline-flex items-center gap-1.5 px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs md:text-sm font-semibold transition-all min-h-[38px] md:min-h-[40px] ${
                mode === 'learn'
                  ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Aprender</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (drills.length === 0 || drillFinished) {
                  startPracticeSession();
                } else {
                  setMode('practice');
                }
              }}
              className={`inline-flex items-center gap-1.5 px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs md:text-sm font-semibold transition-all min-h-[38px] md:min-h-[40px] ${
                mode === 'practice'
                  ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Dumbbell className="w-4 h-4" />
              <span>Practicar</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Level Picker (Desktop; tucked into collapsible Filtros drawer on mobile) */}
            <div className="hidden md:inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              {CEFR_LEVELS.map(({ level: lvl }) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setSelectedLevel(lvl);
                    if (mode === 'practice') setMode('learn');
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors min-h-[34px] ${
                    selectedLevel === lvl
                      ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            {mode === 'learn' && (
              <button
                type="button"
                disabled={loadingAi}
                onClick={handleGenerateMore}
                className="inline-flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs sm:text-sm font-semibold transition-colors min-h-[38px] md:min-h-[40px] disabled:opacity-60 whitespace-nowrap"
              >
                {loadingAi ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Generando...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Nuevas</span>
                    <span className="hidden sm:inline">palabras</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Category Filter (Desktop Learn mode; tucked into collapsible Filtros drawer on mobile) */}
        {mode === 'learn' && (
          <div className="hidden md:flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/80">
            <div className="flex flex-wrap gap-1.5">
              {VOCAB_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors min-h-[34px] ${
                    category === cat.id
                      ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800'
                      : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => startPracticeSession(visibleWords)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline min-h-[34px]"
            >
              <Dumbbell className="w-3.5 h-3.5" />
              <span>Practicar este set ({Math.min(6, Math.max(visibleWords.length, 4))})</span>
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={handleGenerateMore}
            className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold shrink-0"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* LEARN MODE */}
      {mode === 'learn' && (
        <>
          {visibleWords.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-8 text-center space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                No hay palabras precargadas para esta combinación de nivel y categoría.
              </p>
              <button
                type="button"
                disabled={loadingAi}
                onClick={handleGenerateMore}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[44px]"
              >
                <Sparkles className="w-4 h-4" />
                <span>Generar palabras de esta categoría</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleWords.map((item) => {
                const isLearned = normalizedLearned.has(item.word.toLowerCase());
                const isSaved = normalizedSaved.has(item.word.toLowerCase());
                return (
                  <article
                    key={item.id}
                    className={`rounded-2xl bg-white dark:bg-[#0f172a] border p-5 flex flex-col justify-between gap-4 transition-colors ${
                      isLearned
                        ? 'border-emerald-300/80 dark:border-emerald-800/70'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="space-y-3">
                      {/* Header: Word + Dictionary + Audio */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <h3 className="text-lg font-bold font-display text-slate-900 dark:text-white">
                              {item.word}
                            </h3>
                            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                              {item.phonetic}
                            </span>
                          </div>
                          {item.pronunciationGuideEs && (
                            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                              Pronunciación aprox.: <span className="font-semibold">{item.pronunciationGuideEs}</span>
                            </p>
                          )}
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {item.partOfSpeechEs} · Nivel {item.level}
                            {item.category === 'traps' && (
                              <span className="ml-1.5 text-amber-700 dark:text-amber-400 font-semibold">
                                · Trampa del español
                              </span>
                            )}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {onOpenDictionary && (
                            <button
                              type="button"
                              onClick={() => onOpenDictionary(item.word)}
                              aria-label={`Consultar ${item.word} en el diccionario`}
                              title="Ver ficha completa en el diccionario"
                              className="min-w-[40px] min-h-[40px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-sky-950/60 text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 inline-flex items-center justify-center transition-colors"
                            >
                              <Search className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => speakEnglish(item.word.replace(/\s+vs\s+/i, ', '), accent, speechSpeed)}
                            aria-label={`Escuchar ${item.word}`}
                            className="min-w-[40px] min-h-[40px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-sky-950/60 text-sky-600 dark:text-sky-400 inline-flex items-center justify-center transition-colors"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Meaning & Usage */}
                      <div className="space-y-1.5">
                        <p className="text-sm font-semibold text-sky-700 dark:text-sky-300">
                          {item.meaningEs}
                        </p>
                        {item.category === 'traps' ? (
                          <div className="rounded-lg bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 px-2.5 py-2 flex items-start gap-2">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                            <p className="text-xs text-amber-950 dark:text-amber-100 leading-relaxed">
                              {item.usageNoteEs}
                            </p>
                          </div>
                        ) : (
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {item.usageNoteEs}
                          </p>
                        )}
                      </div>

                      {/* Authentic Example */}
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug">
                            “{item.exampleEn}”
                          </p>
                          <button
                            type="button"
                            onClick={() => speakEnglish(item.exampleEn, accent, speechSpeed)}
                            aria-label="Escuchar oración de ejemplo"
                            className="text-sky-600 dark:text-sky-400 hover:text-sky-500 p-1 shrink-0"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {item.exampleEs}
                        </p>
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        disabled={isSaved}
                        onClick={() => handleSaveWordToReview(item)}
                        className={`inline-flex items-center gap-1.5 text-xs font-medium min-h-[36px] px-2.5 rounded-lg transition-colors ${
                          isSaved
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {isSaved ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>En Repaso</span>
                          </>
                        ) : (
                          <>
                            <BookmarkPlus className="w-3.5 h-3.5" />
                            <span>Guardar en Repaso</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleLearnedWord(item.word)}
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold min-h-[36px] px-3 rounded-lg border transition-colors ${
                          isLearned
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isLearned ? 'Aprendida' : 'Marcar aprendida'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* PRACTICE MODE */}
      {mode === 'practice' && !drillFinished && currentDrill && (
        <section className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-6 space-y-5 max-w-2xl">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">
              Ejercicio {drillIndex + 1} de {drills.length}
            </span>
            <span className="font-mono text-sky-600 dark:text-sky-400">
              Nivel {currentDrill.wordItem.level}
            </span>
          </div>

          <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-sky-500 transition-all duration-300"
              style={{ width: `${((drillIndex + 1) / drills.length) * 100}%` }}
            />
          </div>

          {/* Prompt Area */}
          <div className="space-y-2.5">
            {currentDrill.drillType === 'context_choice' && (
              <>
                <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                  Completa la oración con la palabra correcta
                </p>
                <p className="text-lg font-semibold text-slate-900 dark:text-white leading-relaxed">
                  {currentDrill.promptEn}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {currentDrill.promptEs}
                </p>
              </>
            )}

            {currentDrill.drillType === 'meaning_choice' && (
              <>
                <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                  {currentDrill.promptEs}
                </p>
                <div className="flex items-center gap-3">
                  <p className="text-2xl font-bold font-display text-slate-900 dark:text-white">
                    {currentDrill.wordItem.word}
                  </p>
                  <button
                    type="button"
                    onClick={() => speakEnglish(currentDrill.wordItem.word, accent, speechSpeed)}
                    aria-label="Escuchar palabra"
                    className="min-w-[40px] min-h-[40px] rounded-xl bg-slate-100 dark:bg-slate-800 text-sky-600 dark:text-sky-400 inline-flex items-center justify-center"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {currentDrill.wordItem.phonetic} · {currentDrill.wordItem.partOfSpeechEs}
                </p>
              </>
            )}

            {currentDrill.drillType === 'write_word' && (
              <>
                <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                  Escribe la palabra o expresión en inglés
                </p>
                <p className="text-lg font-semibold text-slate-900 dark:text-white">
                  Significado: “{currentDrill.promptEs}”
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Contexto: {currentDrill.promptEn}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Pista: Empieza con <span className="font-mono font-semibold uppercase">{currentDrill.wordItem.word[0]}</span> ({currentDrill.wordItem.partOfSpeechEs.toLowerCase()})
                </p>
              </>
            )}
          </div>

          {/* Answer Input */}
          {currentDrill.drillType === 'write_word' ? (
            <input
              type="text"
              disabled={checked}
              value={typedAnswer}
              onChange={(e) => setTypedAnswer(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !checked && typedAnswer.trim()) {
                  handleCheckDrill();
                }
              }}
              placeholder="Escribe la palabra en inglés..."
              className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
            />
          ) : (
            <div className="grid grid-cols-1 gap-2.5">
              {(currentDrill.options || []).map((opt) => {
                const isSelected = selectedOption === opt;
                const isRightOption =
                  normalizeAnswer(opt) === normalizeAnswer(currentDrill.correctAnswer);

                let style =
                  'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600';
                if (checked) {
                  if (isRightOption) {
                    style =
                      'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold';
                  } else if (isSelected && !isRightOption) {
                    style =
                      'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-900 dark:text-rose-200';
                  }
                } else if (isSelected) {
                  style =
                    'bg-sky-50 dark:bg-sky-950/60 border-sky-500 text-sky-900 dark:text-sky-100 font-semibold';
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={checked}
                    onClick={() => setSelectedOption(opt)}
                    className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm transition-all min-h-[48px] ${style}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          )}

          {/* Feedback Box */}
          {checked && (
            <div
              className={`p-4 rounded-xl border space-y-2 ${
                isCurrentCorrect
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                  : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {isCurrentCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                  )}
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {isCurrentCorrect
                      ? '¡Correcto!'
                      : `Respuesta: ${currentDrill.wordItem.word} — ${currentDrill.wordItem.meaningEs}`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => speakEnglish(currentDrill.wordItem.exampleEn, accent, speechSpeed)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Escuchar
                </button>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                “{currentDrill.wordItem.exampleEn}”
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {currentDrill.wordItem.usageNoteEs}
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setMode('learn')}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 min-h-[44px]"
            >
              Volver a lista
            </button>

            {!checked ? (
              <button
                type="button"
                disabled={
                  currentDrill.drillType === 'write_word' ? !typedAnswer.trim() : !selectedOption
                }
                onClick={handleCheckDrill}
                className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[44px] disabled:opacity-50"
              >
                Comprobar
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNextDrill}
                className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[44px]"
              >
                {drillIndex + 1 < drills.length ? 'Siguiente' : 'Ver resultado'}
              </button>
            )}
          </div>
        </section>
      )}

      {/* PRACTICE SUMMARY */}
      {mode === 'practice' && drillFinished && (
        <section className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-6 space-y-5 max-w-2xl">
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                Práctica completada
              </p>
              <h2 className="mt-1 text-2xl font-bold font-display text-slate-900 dark:text-white">
                {correctCount} de {drills.length} aciertos
              </h2>
            </div>
            <span className="text-2xl font-mono font-bold tabular-nums text-sky-600 dark:text-sky-400">
              {Math.round((correctCount / Math.max(1, drills.length)) * 100)}%
            </span>
          </div>

          <div className="space-y-2">
            {drillResults.map((res, idx) => (
              <div
                key={`${res.item.id}-${idx}`}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {res.isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {res.item.word}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {res.item.meaningEs}
                    </p>
                  </div>
                </div>
                {!normalizedSaved.has(res.item.word.toLowerCase()) && (
                  <button
                    type="button"
                    onClick={() => handleSaveWordToReview(res.item)}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium text-sky-700 dark:text-sky-300 shrink-0"
                  >
                    + Repaso
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            {missedWords.length > 0 && (
              <button
                type="button"
                onClick={() => missedWords.forEach((m) => handleSaveWordToReview(m.item))}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-300 text-sm font-semibold min-h-[44px]"
              >
                <BookmarkPlus className="w-4 h-4" />
                <span>Guardar falladas en Repaso</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => startPracticeSession()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[44px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Practicar otra ronda</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('learn')}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 min-h-[44px]"
            >
              Volver a Aprender
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
