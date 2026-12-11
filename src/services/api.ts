import type {
  AccentPreference,
  CEFRLevel,
  ContextMode,
  DictionaryEntry,
  DictionaryFocus,
  GeneratedVocabWord,
  ListeningExercise,
  PlacementEvaluation,
  PlacementQuestion,
  PronunciationEvaluation,
  PronunciationPhrase,
  QuickSessionBundle,
  QuizGradeResult,
  QuizQuestion,
  ReadingPassage,
  RoleplaySummary,
  WritingEvaluation,
  WritingPrompt,
} from '../types';

function toFriendlyApiError(rawMessage: string | undefined, status?: number): string {
  const msg = (rawMessage || '').trim();

  const looksTechnicalOrRaw =
    !msg ||
    msg.includes('{') ||
    msg.includes('}') ||
    /^\s*</.test(msg) ||
    /"error"\s*:|status"\s*:|UNAVAILABLE|RESOURCE_EXHAUSTED|API_KEY_INVALID|PERMISSION_DENIED|UNAUTHENTICATED|INVALID_ARGUMENT|DEADLINE_EXCEEDED|TypeError|SyntaxError|Failed to fetch|high demand|overloaded|service unavailable|rate limit|too many requests|quota/i.test(
      msg
    );

  if (!looksTechnicalOrRaw) {
    return msg;
  }

  if (
    status === 503 ||
    /503|UNAVAILABLE|high demand|overloaded|service unavailable/i.test(msg)
  ) {
    return 'El servicio de IA está saturado por alta demanda en este momento (503). Puedes intentar de nuevo en unos minutos o continuar más tarde.';
  }
  if (
    status === 429 ||
    /429|RESOURCE_EXHAUSTED|rate limit|too many requests|quota/i.test(msg)
  ) {
    return 'Alcanzaste el límite temporal de peticiones por minuto (429). Espera unos segundos y vuelve a intentar.';
  }
  if (
    status === 401 ||
    status === 403 ||
    /401|403|API_KEY_INVALID|PERMISSION_DENIED|UNAUTHENTICATED/i.test(msg)
  ) {
    return 'No se pudo validar el acceso al servicio de IA. Revisa la configuración e intenta de nuevo.';
  }
  if (status === 408 || status === 504 || /DEADLINE_EXCEEDED|timeout/i.test(msg)) {
    return 'La respuesta está tardando más de lo normal. Intenta de nuevo en unos segundos.';
  }
  if (status === 400 || /INVALID_ARGUMENT/i.test(msg)) {
    return 'No se pudo procesar tu solicitud. Intenta de nuevo.';
  }

  return 'Ocurrió un problema temporal con el servicio de IA. Intenta de nuevo en unos segundos.';
}

async function postJson<T>(url: string, body: unknown, requiredKey?: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor. Verifica tu conexión e intenta de nuevo.');
  }

  const rawData = await res.json().catch(() => null);
  const data =
    rawData && typeof rawData === 'object'
      ? (rawData as Record<string, unknown> & { ok?: boolean; error?: unknown; errorCode?: unknown })
      : {};

  const effectiveStatus = typeof data.errorCode === 'number' ? data.errorCode : res.status;

  if (
    !res.ok ||
    data.ok === false ||
    (typeof data.error === 'string' && data.error.trim().length > 0)
  ) {
    const serverError = typeof data.error === 'string' ? data.error : undefined;
    throw new Error(toFriendlyApiError(serverError, effectiveStatus));
  }

  if (requiredKey) {
    const val = data[requiredKey];
    const isMissing =
      val === undefined ||
      val === null ||
      (typeof val === 'string' && val.trim().length === 0) ||
      (Array.isArray(val) && val.length === 0);
    if (isMissing) {
      throw new Error(
        'El servicio de IA está saturado por alta demanda en este momento (503). Puedes intentar de nuevo en unos minutos o continuar más tarde.'
      );
    }
  }

  return data as T;
}

export const aiApi = {
  generatePlacement(contextMode: ContextMode) {
    return postJson<{ questions: PlacementQuestion[]; modelUsed: string }>(
      '/api/ai/placement/generate',
      { contextMode },
      'questions'
    );
  },

  evaluatePlacement(
    contextMode: ContextMode,
    submissions: Array<{
      targetLevel: string;
      type: string;
      promptText: string;
      expectedAnswer: string;
      userAnswer: string;
    }>
  ) {
    return postJson<PlacementEvaluation & { modelUsed: string }>(
      '/api/ai/placement/evaluate',
      { contextMode, submissions },
      'recommendedLevel'
    );
  },

  generateQuiz(params: {
    level: CEFRLevel;
    contextMode: ContextMode;
    topicTitle?: string;
    topicRule?: string;
    recentPrompts: string[];
    count?: number;
  }) {
    return postJson<{ questions: QuizQuestion[]; modelUsed: string }>(
      '/api/ai/quiz/generate',
      params,
      'questions'
    );
  },

  gradeQuiz(params: {
    level: CEFRLevel;
    items: Array<{
      id: string;
      type: string;
      promptText: string;
      expectedAnswer: string;
      userAnswer: string;
      errorCategory: string;
    }>;
  }) {
    return postJson<{ results: QuizGradeResult[]; modelUsed: string }>(
      '/api/ai/quiz/grade',
      params,
      'results'
    );
  },

  generatePronunciationPhrases(params: {
    level: CEFRLevel;
    contextMode: ContextMode;
    recentPrompts: string[];
  }) {
    return postJson<{ phrases: PronunciationPhrase[]; modelUsed: string }>(
      '/api/ai/pronunciation/generate',
      params,
      'phrases'
    );
  },

  evaluatePronunciation(params: {
    audioBase64: string;
    mimeType: string;
    targetSentence: string;
    level: CEFRLevel;
    accent: AccentPreference;
  }) {
    return postJson<PronunciationEvaluation & { modelUsed: string }>(
      '/api/ai/pronunciation/evaluate',
      params,
      'summaryEs'
    );
  },

  generateWritingPrompt(params: {
    level: CEFRLevel;
    contextMode: ContextMode;
    recentPrompts: string[];
  }) {
    return postJson<WritingPrompt & { modelUsed: string }>(
      '/api/ai/writing/prompt',
      params,
      'scenarioEs'
    );
  },

  evaluateWriting(params: {
    userText: string;
    scenarioEs: string;
    level: CEFRLevel;
    contextMode: ContextMode;
  }) {
    return postJson<WritingEvaluation & { modelUsed: string }>(
      '/api/ai/writing/evaluate',
      params,
      'overallFeedbackEs'
    );
  },

  startRoleplay(params: {
    level: CEFRLevel;
    contextMode: ContextMode;
    scenarioTitle: string;
    scenarioBrief: string;
  }) {
    return postJson<{
      aiRoleEs: string;
      goalEs: string;
      openingMessageEn: string;
      vocabHint: Array<{ en: string; es: string }>;
      modelUsed: string;
    }>('/api/ai/roleplay/start', params, 'openingMessageEn');
  },

  sendRoleplayTurn(params: {
    level: CEFRLevel;
    contextMode: ContextMode;
    scenarioTitle: string;
    aiRoleEs: string;
    history: Array<{ role: 'ai' | 'user'; text: string }>;
    userText?: string;
    audioBase64?: string;
    mimeType?: string;
    turnNumber: number;
    maxTurns: number;
  }) {
    return postJson<{
      userTranscript: string;
      aiReply: string;
      microFeedbackEs: string;
      nextVocabHint: Array<{ en: string; es: string }>;
      modelUsed: string;
    }>('/api/ai/roleplay/turn', params, 'aiReply');
  },

  summarizeRoleplay(params: {
    level: CEFRLevel;
    scenarioTitle: string;
    history: Array<{ role: 'ai' | 'user'; text: string }>;
  }) {
    return postJson<RoleplaySummary & { modelUsed: string }>(
      '/api/ai/roleplay/summary',
      params,
      'overallAssessmentEs'
    );
  },

  generateQuickSession(params: {
    level: CEFRLevel;
    contextMode: ContextMode;
    recentPrompts: string[];
  }) {
    return postJson<QuickSessionBundle & { modelUsed: string }>(
      '/api/ai/quick-session/generate',
      params,
      'grammarItems'
    );
  },

  generateVocabulary(params: {
    level: CEFRLevel;
    contextMode: ContextMode;
    category: 'all' | 'everyday' | 'tech' | 'phrasal' | 'connectors' | 'traps';
    excludeWords: string[];
  }) {
    return postJson<{ words: GeneratedVocabWord[]; modelUsed: string }>(
      '/api/ai/vocabulary/generate',
      params,
      'words'
    );
  },

  generateListening(params: {
    level: CEFRLevel;
    contextMode: ContextMode;
    recentPrompts: string[];
  }) {
    return postJson<ListeningExercise & { modelUsed: string }>(
      '/api/ai/listening/generate',
      params,
      'transcriptEn'
    );
  },

  generateReading(params: {
    level: CEFRLevel;
    contextMode: ContextMode;
    excludeTitles: string[];
  }) {
    return postJson<ReadingPassage & { modelUsed: string }>(
      '/api/reading',
      params,
      'bodyEn'
    );
  },

  lookupDictionary(params: {
    query: string;
    userLevel?: CEFRLevel;
    focus?: DictionaryFocus;
  }) {
    return postJson<DictionaryEntry & { modelUsed: string }>(
      '/api/dictionary',
      params,
      'term'
    );
  },
};
