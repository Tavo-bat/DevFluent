export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export type ContextMode = 'mixed' | 'everyday' | 'tech';

export type ErrorCategory = 'grammar' | 'vocabulary' | 'prepositions' | 'pronunciation' | 'listening';

export type AccentPreference = 'en-US' | 'en-GB';

export type SpeechSpeed = 'normal' | 'slow';

export type NavSection = 'dashboard' | 'roadmap' | 'practice' | 'review' | 'settings';

export type PracticeTab =
  | 'vocabulary'
  | 'reading'
  | 'listening'
  | 'pronunciation'
  | 'writing'
  | 'grammar'
  | 'roleplay';

export type CuratedLinkType =
  | 'Teoría'
  | 'Ejercicios'
  | 'Teoría + Ejercicios'
  | 'Contraste + Ejercicios'
  | 'Audio/Video';

export type CuratedLinkSource =
  | 'Perfect English Grammar'
  | 'Test-English'
  | 'Cambridge Grammar'
  | 'Cambridge Dictionary'
  | 'British Council'
  | 'BBC Learning English';

export interface CuratedLink {
  type: CuratedLinkType;
  label: string;
  source: CuratedLinkSource;
  url: string;
}

export interface CurriculumTopic {
  id: string;
  level: CEFRLevel;
  moduleName: string;
  title: string;
  category: string;
  quickRuleEs: string;
  chunkTipEs: string;
  formulaEs: string;
  commonMistakeEs: string;
  everydayExample: {
    en: string;
    es: string;
  };
  techExample: {
    en: string;
    es: string;
  };
  externalLinks: CuratedLink[];
}

export interface ErrorEntry {
  id: string;
  category: ErrorCategory;
  original: string;
  correction: string;
  explanationEs: string;
  sourceModule: string;
  createdAt: string;
  resolved: boolean;
  addedToSrs?: boolean;
}

export interface SRSCard {
  id: string;
  front: string; // English phrase / chunk
  back: string; // Spanish meaning / note
  example: string; // Authentic example sentence
  level: CEFRLevel;
  contextTag: string;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: number; // timestamp ms
  lastReviewedAt?: number;
  source: 'curated' | 'error' | 'custom';
}

export interface PendingVoiceItem {
  id: string;
  sentence: string;
  translationEs: string;
  contextTagEs: string;
  tipEs?: string;
  level: CEFRLevel;
  addedAt: string;
}

export interface UserPreferences {
  theme: 'dark' | 'light';
  contextMode: ContextMode;
  silentMode: boolean;
  accent: AccentPreference;
  speechSpeed: SpeechSpeed;
  autoPlayRoleplay: boolean;
}

export interface UserProgressState {
  version: number;
  currentLevel: CEFRLevel;
  placementCompleted: boolean;
  placementSummaryEs?: string;
  masteredTopicIds: string[];
  learnedVocabWords: string[];
  topicScores: Record<string, number>;
  streakDays: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  sessionsCompleted: number;
  errorJournal: ErrorEntry[];
  srsCards: SRSCard[];
  voiceQueue: PendingVoiceItem[];
  recentPrompts: string[];
  preferences: UserPreferences;
}

// --- AI DTOs ---

export interface PlacementQuestion {
  id: string;
  targetLevel: CEFRLevel;
  type: 'multiple_choice' | 'fill_blank' | 'error_correction' | 'translation';
  skillTagEs?: string;
  instructionEs: string;
  promptText: string;
  options?: string[];
  hintEs?: string;
  expectedAnswer: string;
}

export interface PlacementEvaluation {
  recommendedLevel: CEFRLevel;
  scorePercent: number;
  summaryEs: string;
  strengthsEs: string[];
  focusAreasEs: string[];
  itemResults: Array<{
    targetLevel?: string;
    isCorrect: boolean;
    betterAnswer: string;
    feedbackEs: string;
  }>;
}

export interface GeneratedVocabWord {
  id: string;
  word: string;
  phonetic: string;
  pronunciationGuideEs?: string;
  partOfSpeechEs: string;
  meaningEs: string;
  usageNoteEs: string;
  exampleEn: string;
  exampleEs: string;
  category: 'everyday' | 'tech' | 'phrasal' | 'connectors' | 'traps';
}

export interface QuizQuestion {
  id: string;
  type: 'fill_blank' | 'error_correction' | 'translation' | 'word_order';
  instructionEs: string;
  promptText: string;
  scrambledWords: string[];
  hintEs: string;
  expectedAnswer: string;
  errorCategory: 'grammar' | 'vocabulary' | 'prepositions';
}

export interface QuizGradeResult {
  id: string;
  isCorrect: boolean;
  correctedSentence: string;
  nativeAlternative: string;
  explanationEs: string;
  errorCategory: 'grammar' | 'vocabulary' | 'prepositions';
}

export interface PronunciationPhrase {
  id: string;
  sentence: string;
  translationEs: string;
  contextTagEs: string;
  tipEs: string;
  focusWords: Array<{
    word: string;
    phoneticHint: string;
    noteEs: string;
  }>;
}

export interface PronunciationEvaluation {
  heardTranscript: string;
  overallScore: number;
  pronunciationScore: number;
  intonationScore: number;
  fluencyScore: number;
  summaryEs: string;
  strengthsEs: string[];
  unclearWords: Array<{
    word: string;
    issueEs: string;
    howToFixEs: string;
    phoneticGuide: string;
  }>;
}

export interface WritingPrompt {
  titleEs: string;
  scenarioEs: string;
  channelLabel: string;
  suggestedWordRange: string;
  usefulChunks: Array<{ en: string; es: string }>;
}

export interface WritingEvaluation {
  score: number;
  correctedVersion: string;
  nativeAlternative: string;
  overallFeedbackEs: string;
  errors: Array<{
    category: 'grammar' | 'vocabulary' | 'prepositions';
    original: string;
    correction: string;
    explanationEs: string;
  }>;
  suggestedFlashcards: Array<{
    front: string;
    back: string;
    example: string;
  }>;
}

export interface RoleplayScenario {
  id: string;
  titleEs: string;
  briefEs: string;
  context: ContextMode;
  minLevel: CEFRLevel;
  settingLabel: string;
}

export interface RoleplayMessage {
  id: string;
  role: 'ai' | 'user';
  text: string;
  microFeedbackEs?: string;
}

export interface RoleplaySummary {
  fluencyScore: number;
  summaryEs: string;
  strengthsEs: string[];
  keyCorrections: Array<{
    category: 'grammar' | 'vocabulary' | 'prepositions';
    original: string;
    correction: string;
    explanationEs: string;
  }>;
  nativeUpgrades: Array<{
    original: string;
    upgrade: string;
    noteEs: string;
  }>;
}

export interface QuickSessionBundle {
  grammarItems: Array<{
    id: string;
    type: 'fill_blank' | 'error_correction' | 'translation';
    instructionEs: string;
    promptText: string;
    hintEs: string;
    expectedAnswer: string;
    errorCategory: 'grammar' | 'vocabulary' | 'prepositions';
  }>;
  voicePhrase: {
    sentence: string;
    translationEs: string;
    tipEs: string;
    scrambledWords: string[];
  };
  microWriting: {
    titleEs: string;
    scenarioEs: string;
    usefulChunks: Array<{ en: string; es: string }>;
  };
}

export interface ListeningQuestion {
  id: string;
  questionEs: string;
  options: string[];
  correctOption: string;
  explanationEs: string;
}

export interface ListeningKeyExpression {
  en: string;
  es: string;
  example: string;
}

export interface ListeningExercise {
  id: string;
  titleEs: string;
  contextLabelEs: string;
  speakerRoleEs: string;
  transcriptEn: string;
  translationEs: string;
  questions: ListeningQuestion[];
  keyExpressions: ListeningKeyExpression[];
}

export type DictionaryFocus = 'mixed' | 'daily' | 'tech';

export type DictionaryRegister = 'cotidiano' | 'tech' | 'formal' | 'informal';

export type DictionaryForms =
  | {
      type: 'verb';
      isIrregular: boolean;
      base: string;
      past: string;
      participle: string;
      gerund: string;
      thirdPerson: string;
    }
  | {
      type: 'other';
      items: Array<{ label: string; value: string }>;
    };

export interface DictionarySense {
  meaningEs: string;
  nuance: string;
  register: DictionaryRegister;
  exampleEn: string;
  exampleEs: string;
}

export interface DictionaryExamplePair {
  en: string;
  es: string;
}

export interface DictionaryCollocation {
  phrase: string;
  meaningEs: string;
}

export interface DictionaryWordFamilyItem {
  word: string;
  partOfSpeechEs: string;
  meaningEs: string;
}

export interface DictionaryRelatedItem {
  term: string;
  noteEs: string;
}

export interface DictionaryEntry {
  term: string;
  detectedLang: 'en' | 'es';
  partOfSpeech: string;
  cefrLevel: CEFRLevel;
  ipa: {
    us: string;
    uk: string;
  };
  pronunciationTip: string;
  falseFriendAlert: string | null;
  usagePattern: string | null;
  forms: DictionaryForms | null;
  senses: DictionarySense[];
  examples: {
    everyday: DictionaryExamplePair;
    tech: DictionaryExamplePair | null;
  };
  collocations: DictionaryCollocation[];
  wordFamily: DictionaryWordFamilyItem[];
  related: DictionaryRelatedItem[];
}

export interface ReadingQuestion {
  id: string;
  questionEs: string;
  options: string[];
  correctOption: string;
  explanationEs: string;
}

export interface ReadingKeyExpression {
  en: string;
  es: string;
  noteEs: string;
}

export interface ReadingPassage {
  id: string;
  level: CEFRLevel;
  context: ContextMode;
  formatLabelEs: string;
  titleEs: string;
  authorOrSourceEs: string;
  bodyEn: string;
  translationEs: string;
  questions: ReadingQuestion[];
  keyExpressions: ReadingKeyExpression[];
  isAiGenerated?: boolean;
}


