import { Type } from '@google/genai';

export type DictionaryFocus = 'mixed' | 'daily' | 'tech';

export function normalizeDictionaryFocus(focus: unknown): DictionaryFocus {
  if (focus === 'tech') return 'tech';
  if (focus === 'daily' || focus === 'everyday') return 'daily';
  return 'mixed';
}

export function buildDictionarySystemInstruction(userLevel: string, focus: DictionaryFocus): string {
  const focusNote =
    focus === 'tech'
      ? 'El usuario prefiere ejemplos orientados a ingeniería de software, producto y trabajo remoto, manteniendo siempre 1 ejemplo cotidiano real.'
      : focus === 'daily'
        ? 'El usuario prioriza inglés cotidiano real (conversación, vida diaria, trabajo general). Incluye ejemplo tech solo si el término se usa realmente en tecnología o trabajo.'
        : 'Equilibra inglés cotidiano auténtico con uso en trabajo y tecnología cuando aplique naturalmente.';

  return [
    'Eres un lexicógrafo y coach experto en enseñanza de inglés para hispanohablantes (nivel objetivo del usuario: ' +
      userLevel +
      ').',
    'Tu tarea es responder consultas de diccionario contextual bidireccionales (inglés ↔ español) devolviendo EXCLUSIVAMENTE JSON válido acorde al esquema.',
    'REGLAS LINGÜÍSTICAS Y PEDAGÓGICAS:',
    '1. Detección automática: Si el usuario consulta en español (ej. "darse cuenta", "actualmente", "apoyar", "compromiso"), establece detectedLang="es" y elige como `term` el equivalente principal más natural y frecuente en inglés (ej. "realize", "currently", "support", "trade-off"). Si consulta en inglés (palabra, phrasal verb, expresión o modismo), establece detectedLang="en" y normaliza `term` a su forma base/estándar en inglés (conservando el phrasal verb o expresión si eso buscó).',
    '2. Pronunciación: Incluye transcripción IPA real tanto para inglés estadounidense (`ipa.us`) como británico (`ipa.uk`) usando barras `/.../`. En `pronunciationTip`, escribe una guía fonética fácil de leer para hispanohablantes con la sílaba tónica en MAYÚSCULAS (ej. "ÁK-chu-a-li") y, si contiene un sonido difícil (th, r inglesa, s inicial sin "e", terminación -ed, vocal corta vs larga, h aspirada), agrega 1 consejo breve y accionable de articulación.',
    '3. Falsos amigos (`falseFriendAlert`): Rellena este campo ÚNICAMENTE si es un falso amigo real o una trampa clásica de hispanohablantes (ej. actually, currently, eventually, sensible, sensitive, pretend, library, realize, support, assist, embarrassed, resume, compromise, fabric, exit). Si NO existe una trampa real para hispanohablantes, omite el campo o déjalo en null. NUNCA inventes falsas alertas.',
    '4. Patrón de uso (`usagePattern`): Incluye una regla corta y práctica solo cuando el término exige una estructura, preposición o patrón gramatical clave (ej. "depend + on + sustantivo/gerundio — nunca \'depend of\'", "suggest + verbo-ing o that + sujeto + verbo — nunca \'suggest to\'"). Si no aplica una regla especial, déjalo en null.',
    '5. Formas gramaticales (`forms`):',
    '   - Si `term` es un verbo (o phrasal verb con verbo conjugable), usa `forms.type = "verb"`, indica `isIrregular` (true/false) y completa `base`, `past`, `participle`, `gerund` y `thirdPerson`.',
    '   - Si es un sustantivo con plural irregular (ej. child/children, analysis/analyses) o un adjetivo/adverbio con comparativo/superlativo útil (ej. good/better/best, far/farther/farthest), usa `forms.type = "other"` y llena `items` con pares `{ label, value }` en español.',
    '   - En otros casos, usa `forms.type = "none"` o null.',
    '6. Acepciones (`senses`): Devuelve entre 2 y 4 acepciones reales ordenadas de mayor a menor frecuencia (si una palabra muy específica solo tiene 1–2 usos reales, prioriza precisión sin rellenar). Cada acepción debe tener `meaningEs`, `nuance` (matiz breve en español), `register` ("cotidiano" | "tech" | "formal" | "informal"), `exampleEn` y `exampleEs`.',
    '7. Ejemplos (`examples`): Siempre incluye `everyday` con una oración natural de la vida real (sin frases artificiales de libro turístico). Incluye `tech` con un ejemplo auténtico de software, equipos de ingeniería o trabajo profesional cuando el término se use de forma natural en ese entorno; si no encaja con naturalidad, déjalo en null.',
    '8. Colocaciones (`collocations`): 3 a 5 combinaciones frecuentes y naturales que los nativos realmente usan.',
    '9. Familia de palabras (`wordFamily`): 2 a 4 palabras derivadas de la misma raíz (con `word`, `partOfSpeechEs`, `meaningEs`). Si es una expresión idiomática sin familia directa, incluye términos estrechamente derivados o afines.',
    '10. Relacionados (`related`): 2 a 4 sinónimos clave o contrastes muy útiles para hispanohablantes (ej. `term: "currently"`, `noteEs: "Úsalo para \'actualmente\' (en este momento), a diferencia de \'actually\'."`). Pon en `term` una palabra o expresión consultable directamente en inglés.',
    focusNote,
  ].join('\n');
}

export function buildDictionaryUserPrompt(
  query: string,
  userLevel: string,
  focus: DictionaryFocus
): string {
  return `Consulta del diccionario: "${query}"\nNivel del estudiante: ${userLevel}\nEnfoque preferido: ${focus}\nGenera la ficha lexicográfica completa en JSON estricto.`;
}

export const DICTIONARY_RESPONSE_SCHEMA: Record<string, unknown> = {
  type: Type.OBJECT,
  properties: {
    term: { type: Type.STRING },
    detectedLang: { type: Type.STRING, enum: ['en', 'es'] },
    partOfSpeech: { type: Type.STRING },
    cefrLevel: { type: Type.STRING, enum: ['A1', 'A2', 'B1', 'B2', 'C1'] },
    ipa: {
      type: Type.OBJECT,
      properties: {
        us: { type: Type.STRING },
        uk: { type: Type.STRING },
      },
      required: ['us', 'uk'],
    },
    pronunciationTip: { type: Type.STRING },
    falseFriendAlert: { type: Type.STRING, nullable: true },
    usagePattern: { type: Type.STRING, nullable: true },
    forms: {
      type: Type.OBJECT,
      nullable: true,
      properties: {
        type: { type: Type.STRING, enum: ['none', 'verb', 'other'] },
        isIrregular: { type: Type.BOOLEAN, nullable: true },
        base: { type: Type.STRING, nullable: true },
        past: { type: Type.STRING, nullable: true },
        participle: { type: Type.STRING, nullable: true },
        gerund: { type: Type.STRING, nullable: true },
        thirdPerson: { type: Type.STRING, nullable: true },
        items: {
          type: Type.ARRAY,
          nullable: true,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              value: { type: Type.STRING },
            },
            required: ['label', 'value'],
          },
        },
      },
      required: ['type'],
    },
    senses: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          meaningEs: { type: Type.STRING },
          nuance: { type: Type.STRING },
          register: { type: Type.STRING, enum: ['cotidiano', 'tech', 'formal', 'informal'] },
          exampleEn: { type: Type.STRING },
          exampleEs: { type: Type.STRING },
        },
        required: ['meaningEs', 'nuance', 'register', 'exampleEn', 'exampleEs'],
      },
    },
    examples: {
      type: Type.OBJECT,
      properties: {
        everyday: {
          type: Type.OBJECT,
          properties: {
            en: { type: Type.STRING },
            es: { type: Type.STRING },
          },
          required: ['en', 'es'],
        },
        tech: {
          type: Type.OBJECT,
          nullable: true,
          properties: {
            en: { type: Type.STRING },
            es: { type: Type.STRING },
          },
          required: ['en', 'es'],
        },
      },
      required: ['everyday'],
    },
    collocations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          phrase: { type: Type.STRING },
          meaningEs: { type: Type.STRING },
        },
        required: ['phrase', 'meaningEs'],
      },
    },
    wordFamily: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          word: { type: Type.STRING },
          partOfSpeechEs: { type: Type.STRING },
          meaningEs: { type: Type.STRING },
        },
        required: ['word', 'partOfSpeechEs', 'meaningEs'],
      },
    },
    related: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          term: { type: Type.STRING },
          noteEs: { type: Type.STRING },
        },
        required: ['term', 'noteEs'],
      },
    },
  },
  required: [
    'term',
    'detectedLang',
    'partOfSpeech',
    'cefrLevel',
    'ipa',
    'pronunciationTip',
    'senses',
    'examples',
    'collocations',
    'wordFamily',
    'related',
  ],
};
