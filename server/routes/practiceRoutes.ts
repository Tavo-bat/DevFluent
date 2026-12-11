import type { Express, Request, Response } from 'express';
import { Type } from '@google/genai';
import {
  MODEL_LITE,
  generateStructured,
  handleApiError,
  type ContextMode,
} from '../ai/geminiClient.ts';
import { buildContextPrompt } from '../prompts/contextPrompt.ts';

export function registerPracticeRoutes(app: Express) {
  // 3. Grammar / Topic Validation Active Recall Quiz Generation (Lite)
  app.post('/api/ai/quiz/generate', async (req: Request, res: Response) => {
    try {
      const {
        level = 'A2',
        contextMode = 'mixed',
        topicTitle,
        topicRule,
        recentPrompts = [],
        count = 5,
      } = req.body as {
        level?: string;
        contextMode?: ContextMode;
        topicTitle?: string;
        topicRule?: string;
        recentPrompts?: string[];
        count?: number;
      };

      const systemInstruction = `Eres un tutor de inglés basado en Recuerdo Activo (Active Recall) para hispanohablantes estudiantes de desarrollo de software.
Todas las instrucciones, pistas y explicaciones deben estar en ESPAÑOL. Las frases objetivo van en INGLÉS auténtico.
${buildContextPrompt(contextMode)}`;

      const topicFocus = topicTitle
        ? `TEMA OBLIGATORIO A EVALUAR: "${topicTitle}". Regla clave: ${topicRule || ''}. Las ${count} preguntas deben poner a prueba directamente este tema.`
        : `Nivel objetivo: ${level}. Mezcla gramática práctica, tiempos verbales, preposiciones, phrasal verbs y conectores propios del nivel ${level}.`;

      const avoidBlock =
        recentPrompts.length > 0
          ? `NUNCA repitas ni parafrasees casi igual estas preguntas recientes:\n- ${recentPrompts.slice(0, 15).join('\n- ')}`
          : '';

      const prompt = `Genera exactamente ${count} ejercicios variados de Recuerdo Activo para nivel ${level}.
${topicFocus}
${avoidBlock}

Incluye una mezcla equilibrada de estos 4 tipos:
1. "fill_blank": Oración en inglés con un hueco representado por "___". SIN opciones múltiples; el estudiante escribe la palabra o frase exacta. En hintEs da la palabra base o pista conceptual en español.
2. "error_correction": Oración en inglés con UN error realista típico de hispanohablantes. El estudiante escribe la oración corregida completa.
3. "translation": Expresión natural en español (cotidiana o tech según contexto) para traducir a un inglés natural (no literal).
4. "word_order": Una oración natural en inglés (6 a 10 palabras). Devuelve "scrambledWords" con todas las palabras desordenadas en un arreglo exacto (sin perder ni duplicar ninguna).

Asegúrate de que en "word_order", unir las palabras de "scrambledWords" en el orden correcto forme exactamente "expectedAnswer".`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                type: { type: Type.STRING, description: 'fill_blank | error_correction | translation | word_order' },
                instructionEs: { type: Type.STRING },
                promptText: { type: Type.STRING },
                scrambledWords: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Solo con palabras cuando type es word_order; arreglo vacío en los demás tipos',
                },
                hintEs: { type: Type.STRING },
                expectedAnswer: { type: Type.STRING },
                errorCategory: { type: Type.STRING, description: 'grammar | vocabulary | prepositions' },
              },
              required: [
                'id',
                'type',
                'instructionEs',
                'promptText',
                'scrambledWords',
                'hintEs',
                'expectedAnswer',
                'errorCategory',
              ],
            },
          },
        },
        required: ['questions'],
      };

      const { data, modelUsed } = await generateStructured<{ questions: unknown[] }>({
        model: MODEL_LITE,
        contents: prompt,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({ ...data, modelUsed });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 4. Active Recall Quiz Flexible Grading (Lite)
  app.post('/api/ai/quiz/grade', async (req: Request, res: Response) => {
    try {
      const { level = 'A2', items } = req.body as {
        level?: string;
        items: Array<{
          id: string;
          type: string;
          promptText: string;
          expectedAnswer: string;
          userAnswer: string;
          errorCategory: string;
        }>;
      };

      const systemInstruction = `Eres un evaluador preciso y empático de inglés para hispanohablantes (nivel ${level}).
Evalúa las respuestas con criterio real: acepta contracciones válidas (I'm / I am, don't / do not), puntuación menor opcional y sinónimos 100% naturales que cumplan la regla evaluada. Marca incorrecto si hay error gramatical, preposición equivocada o calco literal del español.
Explica SIEMPRE en ESPAÑOL claro, directo y sin rodeos.`;

      const prompt = `Califica cada respuesta del estudiante:
${JSON.stringify(items, null, 2)}

Para cada ítem, indica si es correcto (isCorrect), la mejor respuesta natural (correctedSentence — la oración completa corregida en inglés), una explicación clara en español (explanationEs), y si hubo error, clasifícalo en grammar, vocabulary o prepositions.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          results: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                isCorrect: { type: Type.BOOLEAN },
                correctedSentence: { type: Type.STRING },
                nativeAlternative: { type: Type.STRING },
                explanationEs: { type: Type.STRING },
                errorCategory: { type: Type.STRING, description: 'grammar | vocabulary | prepositions' },
              },
              required: ['id', 'isCorrect', 'correctedSentence', 'nativeAlternative', 'explanationEs', 'errorCategory'],
            },
          },
        },
        required: ['results'],
      };

      const { data, modelUsed } = await generateStructured<{ results: unknown[] }>({
        model: MODEL_LITE,
        contents: prompt,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({ ...data, modelUsed });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 12. Quick 10-Minute Interleaving Session Bundle (Lite)
  app.post('/api/ai/quick-session/generate', async (req: Request, res: Response) => {
    try {
      const { level = 'A2', contextMode = 'mixed', recentPrompts = [] } = req.body as {
        level?: string;
        contextMode?: ContextMode;
        recentPrompts?: string[];
      };

      const systemInstruction = `Eres el diseñador de una "Sesión Rápida de 10 minutos" con técnica de interleaving (mezcla de habilidades) para un estudiante hispanohablante de desarrollo de software (nivel ${level}).
Todas las consignas y explicaciones van en ESPAÑOL. Los ejercicios van en INGLÉS auténtico.
${buildContextPrompt(contextMode)}`;

      const avoidBlock =
        recentPrompts.length > 0
          ? `No repitas estas consignas recientes:\n- ${recentPrompts.slice(0, 10).join('\n- ')}`
          : '';

      const prompt = `Genera un paquete compacto de sesión rápida de 3 bloques para nivel ${level}:
1. grammarItems: 2 ejercicios breves de Recuerdo Activo (1 fill_blank sin opciones y 1 error_correction o translation).
2. voicePhrase: 1 frase realista para shadowing/pronunciación (incluye scrambledWords por si el usuario está en Modo Silencioso y la resuelve escuchando y armando la frase).
3. microWriting: 1 mini reto de escritura (20-45 palabras) con 2 chunks útiles.
${avoidBlock}`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          grammarItems: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                type: { type: Type.STRING, description: 'fill_blank | error_correction | translation' },
                instructionEs: { type: Type.STRING },
                promptText: { type: Type.STRING },
                hintEs: { type: Type.STRING },
                expectedAnswer: { type: Type.STRING },
                errorCategory: { type: Type.STRING, description: 'grammar | vocabulary | prepositions' },
              },
              required: ['id', 'type', 'instructionEs', 'promptText', 'hintEs', 'expectedAnswer', 'errorCategory'],
            },
          },
          voicePhrase: {
            type: Type.OBJECT,
            properties: {
              sentence: { type: Type.STRING },
              translationEs: { type: Type.STRING },
              tipEs: { type: Type.STRING },
              scrambledWords: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['sentence', 'translationEs', 'tipEs', 'scrambledWords'],
          },
          microWriting: {
            type: Type.OBJECT,
            properties: {
              titleEs: { type: Type.STRING },
              scenarioEs: { type: Type.STRING },
              usefulChunks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    en: { type: Type.STRING },
                    es: { type: Type.STRING },
                  },
                  required: ['en', 'es'],
                },
              },
            },
            required: ['titleEs', 'scenarioEs', 'usefulChunks'],
          },
        },
        required: ['grammarItems', 'voicePhrase', 'microWriting'],
      };

      const { data, modelUsed } = await generateStructured<Record<string, unknown>>({
        model: MODEL_LITE,
        contents: prompt,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({ ...data, modelUsed });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 13. Vocabulary Set Generation (Lite)
  app.post('/api/ai/vocabulary/generate', async (req: Request, res: Response) => {
    try {
      const {
        level = 'A1',
        contextMode = 'mixed',
        category = 'all',
        excludeWords = [],
      } = req.body as {
        level?: string;
        contextMode?: ContextMode;
        category?: 'all' | 'everyday' | 'tech' | 'phrasal' | 'connectors' | 'traps';
        excludeWords?: string[];
      };

      const categoryHint =
        category === 'everyday'
          ? 'Enfócate en expresiones y palabras cotidianas muy usadas en conversaciones reales.'
          : category === 'tech'
            ? 'Enfócate en vocabulario clave de desarrollo de software, comunicación técnica y trabajo en equipo.'
            : category === 'phrasal'
              ? 'Enfócate en phrasal verbs de altísima frecuencia tanto cotidianos como técnicos.'
              : category === 'connectors'
                ? 'Enfócate en conectores y marcadores del discurso para unir ideas con naturalidad.'
                : category === 'traps'
                  ? 'Enfócate en falsos amigos reales y confusiones clásicas de hispanohablantes (trampas del español) explicando brevemente el error común.'
                  : 'Combina palabras útiles, expresiones cotidianas, phrasal verbs y conectores según el enfoque activo.';

      const avoidBlock =
        excludeWords.length > 0
          ? `\nNO repitas ninguna de estas palabras/expresiones ya vistas: ${excludeWords.slice(0, 35).join(', ')}.`
          : '';

      const systemInstruction = `Eres un coach de vocabulario en inglés para hispanohablantes estudiantes de análisis y desarrollo de software (nivel ${level}).
Explicaciones, significados y notas de uso en ESPAÑOL claro y práctico; palabras y ejemplos en INGLÉS auténtico.
${buildContextPrompt(contextMode)}`;

      const prompt = `Genera un set de 6 palabras o expresiones clave de nivel ${level} para aprender y practicar.
${categoryHint}
Cada palabra debe incluir:
- word: la palabra o expresión en inglés (1 a 4 palabras).
- phonetic: transcripción fonética IPA real.
- pronunciationGuideEs: guía breve de pronunciación aproximada para hispanohablantes fiel al IPA (ej. "ÁK-chu-a-li").
- partOfSpeechEs: categoría gramatical en español (ej. Verbo, Sustantivo, Adjetivo, Phrasal verb, Conector, Expresión).
- meaningEs: significado claro y directo en español.
- usageNoteEs: 1 frase breve en español explicando cuándo usarla o advirtiendo si hay un falso amigo común.
- exampleEn: 1 oración real y natural en inglés que use EXACTAMENTE esa palabra/expresión.
- exampleEs: traducción natural al español de exampleEn.
- category: exactamente "everyday", "tech", "phrasal", "connectors" o "traps".
${avoidBlock}`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          words: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                word: { type: Type.STRING },
                phonetic: { type: Type.STRING },
                pronunciationGuideEs: { type: Type.STRING },
                partOfSpeechEs: { type: Type.STRING },
                meaningEs: { type: Type.STRING },
                usageNoteEs: { type: Type.STRING },
                exampleEn: { type: Type.STRING },
                exampleEs: { type: Type.STRING },
                category: { type: Type.STRING, description: 'everyday | tech | phrasal | connectors | traps' },
              },
              required: [
                'id',
                'word',
                'phonetic',
                'pronunciationGuideEs',
                'partOfSpeechEs',
                'meaningEs',
                'usageNoteEs',
                'exampleEn',
                'exampleEs',
                'category',
              ],
            },
          },
        },
        required: ['words'],
      };

      const { data, modelUsed } = await generateStructured<{ words: unknown[] }>({
        model: MODEL_LITE,
        contents: prompt,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({ ...data, modelUsed });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 14. Listening Comprehension Lab (audio-first without visible text)
  app.post('/api/ai/listening/generate', async (req: Request, res: Response) => {
    try {
      const { level = 'A2', contextMode = 'mixed', recentPrompts = [] } = req.body as {
        level?: string;
        contextMode?: ContextMode;
        recentPrompts?: string[];
      };

      const systemInstruction = `Eres un diseñador pedagógico de comprensión auditiva en inglés real para hispanohablantes estudiantes de desarrollo de software.
El audio (transcriptEn) debe sonar 100% como habla natural y espontánea (contracciones, ritmo hablado real, nada robótico ni de libro de texto escolar).
Las preguntas de comprensión, sus opciones y explicaciones van en ESPAÑOL claro, directo y sin jerga innecesaria.
${buildContextPrompt(contextMode)}`;

      const avoidBlock =
        recentPrompts.length > 0
          ? `Evita repetir estos temas o títulos recientes:\n- ${recentPrompts.slice(0, 10).join('\n- ')}`
          : '';

      const prompt = `Crea 1 ejercicio corto de comprensión auditiva en inglés para nivel ${level}.
Elige un escenario realista acorde al enfoque elegido: por ejemplo, una nota de voz de un amigo, un resumen breve de daily standup, alguien explicando un problema técnico, un compañero coordinando una entrega o un mensaje de voz sobre un cambio de planes.

Requisitos obligatorios:
- id: identificador único breve (ej. "listen-1").
- titleEs: título breve y atractivo en español (ej. "Actualización rápida antes del despliegue").
- contextLabelEs: etiqueta corta de contexto (ej. "Nota de voz", "Daily standup", "Reporte técnico", "Mensaje de un amigo").
- speakerRoleEs: quién habla (ej. "Compañero de backend", "Amiga cercana", "Líder de equipo").
- transcriptEn: monólogo hablado natural en INGLÉS de EXACTAMENTE 3 a 5 oraciones completas, calibrado al nivel ${level}.
- translationEs: traducción natural al español del audio completo.
- questions: EXACTAMENTE 3 preguntas breves de comprensión auditiva en español (idea principal, detalle específico e intención/próximo paso), cada una con:
  * id ("lq1", "lq2", "lq3")
  * questionEs (pregunta clara en español)
  * options (EXACTAMENTE 4 opciones breves y plausibles en español)
  * correctOption (debe coincidir EXACTAMENTE carácter por carácter con una de las 4 opciones)
  * explanationEs (1 frase clara en español explicando qué se escuchó en el audio y por qué esa es la respuesta correcta).
- keyExpressions: 3 expresiones útiles extraídas del propio audio (en: expresión en inglés, es: significado natural en español, example: frase corta de ejemplo en inglés).
${avoidBlock}`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          titleEs: { type: Type.STRING },
          contextLabelEs: { type: Type.STRING },
          speakerRoleEs: { type: Type.STRING },
          transcriptEn: { type: Type.STRING },
          translationEs: { type: Type.STRING },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                questionEs: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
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
                example: { type: Type.STRING },
              },
              required: ['en', 'es', 'example'],
            },
          },
        },
        required: [
          'id',
          'titleEs',
          'contextLabelEs',
          'speakerRoleEs',
          'transcriptEn',
          'translationEs',
          'questions',
          'keyExpressions',
        ],
      };

      const { data, modelUsed } = await generateStructured<Record<string, unknown>>({
        model: MODEL_LITE,
        contents: prompt,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({
        ...data,
        questions: Array.isArray(data.questions) ? data.questions : [],
        keyExpressions: Array.isArray(data.keyExpressions) ? data.keyExpressions : [],
        modelUsed,
      });
    } catch (err) {
      handleApiError(res, err);
    }
  });
}
