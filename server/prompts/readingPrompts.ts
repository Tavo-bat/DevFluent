import { Type } from '@google/genai';

export type ReadingContextMode = 'mixed' | 'everyday' | 'tech';

export function normalizeReadingContext(raw: unknown): ReadingContextMode {
  if (raw === 'tech') return 'tech';
  if (raw === 'everyday' || raw === 'daily') return 'everyday';
  return 'mixed';
}

export function buildReadingSystemInstruction(level: string, contextMode: ReadingContextMode): string {
  const contextNote =
    contextMode === 'tech'
      ? 'El texto debe ser un escenario real de ingeniería de software o trabajo remoto tech (mensaje de Slack del equipo, reporte de bug, comentario de Pull Request, correo técnico de incidente o release notes).'
      : contextMode === 'everyday'
        ? 'El texto debe ser una situación cotidiana real (nota de un compañero de piso, correo de una reserva o clínica, mensaje sobre planes de viaje, aviso del edificio o recomendación de un amigo).'
        : 'Alterna de forma natural entre textos reales de trabajo remoto/tech (Slack, correos laborales, comentarios de PR, reportes de incidentes) y vida cotidiana real.';

  const lengthRule: Record<string, string> = {
    A1: '60 a 85 palabras, frases cortas y claras, presente simple/continuo y vocabulario de alta frecuencia.',
    A2: '80 a 110 palabras, pasado simple, futuro cercano y conectores cotidianos (because, so, however).',
    B1: '100 a 135 palabras, tiempos perfectos, modales de recomendación/obligación y expresiones idiomáticas frecuentes.',
    B2: '120 a 155 palabras, matices profesionales, condicionales, voz pasiva natural y phrasal verbs comunes.',
    C1: '135 a 175 palabras, tono ejecutivo/técnico natural, hedging, conectores avanzados e inferencias implícitas.',
  };

  return [
    `Eres un profesor experto de comprensión lectora en inglés para hispanohablantes (nivel MCER objetivo: ${level}).`,
    'Genera UNA lectura breve y auténtica en inglés con 3 preguntas de comprensión e inferencia en español y 4 a 6 expresiones clave.',
    contextNote,
    `Calibración estricta para nivel ${level}: ${lengthRule[level] || lengthRule.B1}`,
    'REGLAS CRÍTICAS:',
    '1. `bodyEn` debe sonar como inglés real y natural (sin sonar a libro de texto artificial). Usa saltos de línea si el formato es un correo, reporte o mensaje de Slack.',
    '2. `questions`: exactamente 3 preguntas en español (mezcla comprensión literal + 1 pregunta de inferencia o intención del autor). Cada pregunta debe tener 4 opciones plausibles en español, y `correctOption` debe coincidir LITERALMENTE carácter por carácter con una de las 4 opciones en `options`.',
    '3. `keyExpressions`: entre 4 y 6 expresiones o palabras útiles en inglés que APAREZCAN LITERALMENTE (misma forma exacta) dentro de `bodyEn` para poder subrayarlas en el texto.',
    '4. `translationEs`: traducción completa, fiel y natural al español de `bodyEn`.',
    '5. Responde EXCLUSIVAMENTE con JSON válido acorde al esquema.',
  ].join('\n');
}

export function buildReadingUserPrompt(
  level: string,
  contextMode: ReadingContextMode,
  excludeTitles: string[]
): string {
  const avoidList = excludeTitles.slice(0, 12).filter(Boolean);
  const avoidClause =
    avoidList.length > 0
      ? `\nEvita repetir estos temas o títulos ya vistos: ${avoidList.join(' | ')}.`
      : '';

  return [
    `Crea una lectura aplicada de nivel ${level} con enfoque "${contextMode}".`,
    'Asegúrate de que cada expresión en `keyExpressions[].en` aparezca textualmente dentro de `bodyEn`.',
    avoidClause,
  ]
    .filter(Boolean)
    .join('\n');
}

export const READING_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    titleEs: { type: Type.STRING },
    formatLabelEs: { type: Type.STRING },
    authorOrSourceEs: { type: Type.STRING },
    bodyEn: { type: Type.STRING },
    translationEs: { type: Type.STRING },
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          questionEs: { type: Type.STRING },
          options: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          correctOption: { type: Type.STRING },
          explanationEs: { type: Type.STRING },
        },
        required: ['id', 'questionEs', 'options', 'correctOption', 'explanationEs'],
      },
    },
    keyExpressions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          en: { type: Type.STRING },
          es: { type: Type.STRING },
          noteEs: { type: Type.STRING },
        },
        required: ['en', 'es', 'noteEs'],
      },
    },
  },
  required: [
    'titleEs',
    'formatLabelEs',
    'authorOrSourceEs',
    'bodyEn',
    'translationEs',
    'questions',
    'keyExpressions',
  ],
};
