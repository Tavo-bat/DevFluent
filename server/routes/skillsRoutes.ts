import type { Express, Request, Response } from 'express';
import { Type } from '@google/genai';
import {
  MODEL_FLASH,
  MODEL_LITE,
  generateStructured,
  handleApiError,
  type ContextMode,
} from '../ai/geminiClient.ts';
import { buildContextPrompt } from '../prompts/contextPrompt.ts';

export function registerSkillsRoutes(app: Express) {
  // 5. Pronunciation & Shadowing Phrase Generation (Lite)
  app.post('/api/ai/pronunciation/generate', async (req: Request, res: Response) => {
    try {
      const { level = 'A2', contextMode = 'mixed', recentPrompts = [] } = req.body as {
        level?: string;
        contextMode?: ContextMode;
        recentPrompts?: string[];
      };

      const systemInstruction = `Eres un coach de pronunciación y shadowing de inglés para hispanohablantes que estudian desarrollo de software.
Las explicaciones y consejos fonéticos van en ESPAÑOL. Las frases objetivo van en INGLÉS natural.
${buildContextPrompt(contextMode)}`;

      const avoidBlock =
        recentPrompts.length > 0
          ? `Evita repetir estas frases recientes:\n- ${recentPrompts.slice(0, 12).join('\n- ')}`
          : '';

      const prompt = `Genera 3 frases realistas para practicar pronunciación y shadowing en nivel ${level}.
Cuando el contexto sea "tech" o "mixed", incluye términos técnicos reales que suelen pronunciarse mal en español (ej: cache, queue, query, asynchronous, architecture, deprecated, boolean, regex, feature, schedule, throughput, agile, deployment, environment, issue).
${avoidBlock}

Para cada frase devuelve:
- sentence: la frase en inglés (entre 7 y 16 palabras).
- translationEs: traducción natural al español.
- contextTagEs: etiqueta corta del escenario (ej. "Daily standup", "Code review", "Charla con amigos").
- focusWords: 2 a 4 palabras clave de la frase con su pronunciación aproximada amigable y consejo corto en español.
- tipEs: consejo breve de entonación o linking (enlace de palabras) en español.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          phrases: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                sentence: { type: Type.STRING },
                translationEs: { type: Type.STRING },
                contextTagEs: { type: Type.STRING },
                tipEs: { type: Type.STRING },
                focusWords: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      word: { type: Type.STRING },
                      phoneticHint: { type: Type.STRING },
                      noteEs: { type: Type.STRING },
                    },
                    required: ['word', 'phoneticHint', 'noteEs'],
                  },
                },
              },
              required: ['id', 'sentence', 'translationEs', 'contextTagEs', 'tipEs', 'focusWords'],
            },
          },
        },
        required: ['phrases'],
      };

      const { data, modelUsed } = await generateStructured<{ phrases: unknown[] }>({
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

  // 6. Multimodal Pronunciation Evaluation (Flash)
  app.post('/api/ai/pronunciation/evaluate', async (req: Request, res: Response) => {
    try {
      const { audioBase64, mimeType = 'audio/webm', targetSentence, level = 'A2', accent = 'en-US' } = req.body as {
        audioBase64: string;
        mimeType?: string;
        targetSentence: string;
        level?: string;
        accent?: string;
      };

      if (!audioBase64) {
        return res.status(400).json({ error: 'No se recibió audio para evaluar.' });
      }

      const systemInstruction = `Eres un fonetista y coach de pronunciación de inglés especializado en ayudar a hispanohablantes (nivel ${level}, acento de referencia ${accent}).
Escucha con atención el audio grabado y compáralo con la frase objetivo.
Evalúa honestamente: si el audio está en silencio, inaudible o dice algo completamente distinto, refleja eso con claridad y una puntuación baja.
Todas tus explicaciones y consejos de articulación (posición de lengua, labios, vibración, acento tónico, vocales cortas/largas) deben estar en ESPAÑOL claro y práctico.`;

      const cleanMime = mimeType.split(';')[0] || 'audio/webm';

      const contents = {
        parts: [
          {
            inlineData: {
              mimeType: cleanMime,
              data: audioBase64,
            },
          },
          {
            text: `Frase objetivo que el estudiante intentó pronunciar:
"${targetSentence}"

Analiza el audio y devuelve:
1. heardTranscript: lo que realmente escuchaste en el audio.
2. overallScore (0-100), pronunciationScore (0-100), intonationScore (0-100), fluencyScore (0-100).
3. summaryEs: evaluación directa y constructiva en español (2-3 frases).
4. unclearWords: lista exacta de palabras que sonaron poco claras, omitidas o con fuerte interferencia del español, explicando en español qué sonó mal y cómo mover lengua/labios/acento para corregirlo.
5. strengthsEs: 1 o 2 aspectos que sonaron bien.`,
          },
        ],
      };

      const schema = {
        type: Type.OBJECT,
        properties: {
          heardTranscript: { type: Type.STRING },
          overallScore: { type: Type.INTEGER },
          pronunciationScore: { type: Type.INTEGER },
          intonationScore: { type: Type.INTEGER },
          fluencyScore: { type: Type.INTEGER },
          summaryEs: { type: Type.STRING },
          strengthsEs: { type: Type.ARRAY, items: { type: Type.STRING } },
          unclearWords: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                word: { type: Type.STRING },
                issueEs: { type: Type.STRING },
                howToFixEs: { type: Type.STRING },
                phoneticGuide: { type: Type.STRING },
              },
              required: ['word', 'issueEs', 'howToFixEs', 'phoneticGuide'],
            },
          },
        },
        required: [
          'heardTranscript',
          'overallScore',
          'pronunciationScore',
          'intonationScore',
          'fluencyScore',
          'summaryEs',
          'strengthsEs',
          'unclearWords',
        ],
      };

      const { data, modelUsed } = await generateStructured<Record<string, unknown>>({
        model: MODEL_FLASH,
        contents,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({ ...data, modelUsed });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 7. Writing Challenge Prompt Generation (Lite)
  app.post('/api/ai/writing/prompt', async (req: Request, res: Response) => {
    try {
      const { level = 'A2', contextMode = 'mixed', recentPrompts = [] } = req.body as {
        level?: string;
        contextMode?: ContextMode;
        recentPrompts?: string[];
      };

      const systemInstruction = `Eres un mentor de escritura práctica en inglés para hispanohablantes que estudian desarrollo de software.
La consigna del reto va en ESPAÑOL. Las expresiones útiles de ayuda van en INGLÉS con traducción breve.
${buildContextPrompt(contextMode)}`;

      const avoidBlock =
        recentPrompts.length > 0
          ? `Evita proponer estos retos recientes:\n- ${recentPrompts.slice(0, 10).join('\n- ')}`
          : '';

      const prompt = `Crea 1 reto corto y realista de redacción en inglés para nivel ${level}.
Ejemplos del tono esperado según el contexto: describir un bug en un ticket, responder a un compañero por Slack sobre un PR, justificar una decisión técnica breve, o contarle a un amigo por chat cómo te fue esta semana o resolver un imprevisto cotidiano.
${avoidBlock}`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          titleEs: { type: Type.STRING },
          scenarioEs: {
            type: Type.STRING,
            description: 'Situación realista y qué debe escribir el estudiante (2-3 líneas en español)',
          },
          channelLabel: {
            type: Type.STRING,
            description: 'Ej. Slack del equipo, Ticket de Jira, WhatsApp con un amigo, Comentario en PR',
          },
          suggestedWordRange: { type: Type.STRING, description: 'Ej. 35 - 65 palabras' },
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
        required: ['titleEs', 'scenarioEs', 'channelLabel', 'suggestedWordRange', 'usefulChunks'],
      };

      const { data, modelUsed } = await generateStructured<Record<string, unknown>>({
        model: MODEL_LITE,
        contents: prompt,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({
        ...data,
        usefulChunks: Array.isArray(data.usefulChunks) ? data.usefulChunks : [],
        modelUsed,
      });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 8. Writing Deep Evaluation (Flash)
  app.post('/api/ai/writing/evaluate', async (req: Request, res: Response) => {
    try {
      const { userText, scenarioEs, level = 'A2', contextMode = 'mixed' } = req.body as {
        userText: string;
        scenarioEs: string;
        level?: string;
        contextMode?: ContextMode;
      };

      if (!userText || !userText.trim()) {
        return res.status(400).json({ error: 'Escribe tu respuesta en inglés antes de evaluar.' });
      }

      const systemInstruction = `Eres un editor y tutor de inglés experto en detectar calcos del español y mejorar la naturalidad de estudiantes hispanohablantes de software (nivel ${level}).
${buildContextPrompt(contextMode)}
Explica todo en ESPAÑOL claro y pedagógico.`;

      const prompt = `Reto propuesto: ${scenarioEs}
Texto escrito por el estudiante:
"""
${userText}
"""

Evalúa el texto y entrega:
1. score (0-100)
2. correctedVersion: la versión del estudiante corregida de forma natural manteniendo su idea original.
3. nativeAlternative: cómo lo escribiría un hablante nativo (o desarrollador senior si es contexto tech) de manera aún más fluida y concisa.
4. overallFeedbackEs: comentario general útil en español (qué funcionó bien y qué priorizar).
5. errors: lista detallada de cada error real encontrado, con category ("grammar" | "vocabulary" | "prepositions"), original, correction y explanationEs.
6. suggestedFlashcards: 1 o 2 chunks útiles (front: inglés, back: español, example: frase de ejemplo) para practicar en SRS.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.INTEGER },
          correctedVersion: { type: Type.STRING },
          nativeAlternative: { type: Type.STRING },
          overallFeedbackEs: { type: Type.STRING },
          errors: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING, description: 'grammar | vocabulary | prepositions' },
                original: { type: Type.STRING },
                correction: { type: Type.STRING },
                explanationEs: { type: Type.STRING },
              },
              required: ['category', 'original', 'correction', 'explanationEs'],
            },
          },
          suggestedFlashcards: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                front: { type: Type.STRING },
                back: { type: Type.STRING },
                example: { type: Type.STRING },
              },
              required: ['front', 'back', 'example'],
            },
          },
        },
        required: ['score', 'correctedVersion', 'nativeAlternative', 'overallFeedbackEs', 'errors', 'suggestedFlashcards'],
      };

      const { data, modelUsed } = await generateStructured<Record<string, unknown>>({
        model: MODEL_FLASH,
        contents: prompt,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({
        ...data,
        score: typeof data.score === 'number' ? data.score : 0,
        correctedVersion: typeof data.correctedVersion === 'string' ? data.correctedVersion : userText,
        nativeAlternative: typeof data.nativeAlternative === 'string' ? data.nativeAlternative : '',
        overallFeedbackEs: typeof data.overallFeedbackEs === 'string' ? data.overallFeedbackEs : '',
        errors: Array.isArray(data.errors) ? data.errors : [],
        suggestedFlashcards: Array.isArray(data.suggestedFlashcards) ? data.suggestedFlashcards : [],
        modelUsed,
      });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 9. Roleplay Start (Lite)
  app.post('/api/ai/roleplay/start', async (req: Request, res: Response) => {
    try {
      const { level = 'A2', contextMode = 'mixed', scenarioTitle, scenarioBrief } = req.body as {
        level?: string;
        contextMode?: ContextMode;
        scenarioTitle: string;
        scenarioBrief: string;
      };

      const systemInstruction = `Eres un compañero de conversación realista en inglés para un estudiante hispanohablante de desarrollo de software (nivel ${level}).
${buildContextPrompt(contextMode)}
Mantén tus turnos breves (1 a 3 frases máximo), naturales y conversacionales, como una persona real hablando en persona o en videollamada.`;

      const prompt = `Inicia una mini-conversación guiada de máximo 5 turnos para este escenario:
Título: ${scenarioTitle}
Contexto: ${scenarioBrief}

Devuelve:
- aiRoleEs: quién eres en español (ej. "Tech Lead del equipo", "Compañero de clase", "Amigo cercano").
- goalEs: objetivo concreto del estudiante en estos 5 turnos (en español).
- openingMessageEn: tu primera intervención natural en inglés para abrir la charla (breve, con una pregunta abierta clara).
- vocabHint: 3 frases/chunks breves en inglés con traducción corta al español por si el estudiante se bloquea.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          aiRoleEs: { type: Type.STRING },
          goalEs: { type: Type.STRING },
          openingMessageEn: { type: Type.STRING },
          vocabHint: {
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
        required: ['aiRoleEs', 'goalEs', 'openingMessageEn', 'vocabHint'],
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

  // 10. Roleplay Turn (Lite for text, Flash for multimodal audio)
  app.post('/api/ai/roleplay/turn', async (req: Request, res: Response) => {
    try {
      const {
        level = 'A2',
        contextMode = 'mixed',
        scenarioTitle,
        aiRoleEs,
        history,
        userText,
        audioBase64,
        mimeType = 'audio/webm',
        turnNumber = 1,
        maxTurns = 5,
      } = req.body as {
        level?: string;
        contextMode?: ContextMode;
        scenarioTitle: string;
        aiRoleEs: string;
        history: Array<{ role: 'ai' | 'user'; text: string }>;
        userText?: string;
        audioBase64?: string;
        mimeType?: string;
        turnNumber?: number;
        maxTurns?: number;
      };

      const isAudio = Boolean(audioBase64);
      const isLastTurn = turnNumber >= maxTurns;

      const systemInstruction = `Actúas como "${aiRoleEs}" en una mini-conversación realista de ${maxTurns} turnos ("${scenarioTitle}") con un estudiante hispanohablante de nivel ${level}.
${buildContextPrompt(contextMode)}
Responde en inglés de forma breve y natural (1 a 3 frases).
${isLastTurn ? 'Este es el ÚLTIMO turno del intercambio: cierra la conversación de manera cordial y natural sin abrir un tema nuevo.' : 'Continúa la conversación con fluidez y haz una pregunta o comentario que invite al siguiente turno.'}`;

      const transcriptText = history
        .map((m) => `${m.role === 'ai' ? 'AI' : 'Estudiante'}: ${m.text}`)
        .join('\n');

      const instructionText = `Historial hasta ahora (Turno actual del estudiante: ${turnNumber}/${maxTurns}):
${transcriptText}

${isAudio ? 'Escucha el audio adjunto del estudiante, transcríbelo fielmente en "userTranscript", y responde en tu rol.' : `Mensaje del estudiante: "${userText}"`}

Devuelve JSON con:
- userTranscript: lo que dijo/escribió el estudiante.
- aiReply: tu respuesta natural en inglés (breve).
- microFeedbackEs: un consejo ultra breve en español (máximo 1 frase) solo si hubo un error notable en este turno, o un refuerzo breve positivo si estuvo natural.
- nextVocabHint: ${isLastTurn ? 'arreglo vacío' : '3 chunks útiles en inglés con traducción corta al español para ayudarle a responder al siguiente turno'}.`;

      const contents = isAudio
        ? {
            parts: [
              {
                inlineData: {
                  mimeType: mimeType.split(';')[0] || 'audio/webm',
                  data: audioBase64!,
                },
              },
              { text: instructionText },
            ],
          }
        : instructionText;

      const schema = {
        type: Type.OBJECT,
        properties: {
          userTranscript: { type: Type.STRING },
          aiReply: { type: Type.STRING },
          microFeedbackEs: { type: Type.STRING },
          nextVocabHint: {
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
        required: ['userTranscript', 'aiReply', 'microFeedbackEs', 'nextVocabHint'],
      };

      const { data, modelUsed } = await generateStructured<Record<string, unknown>>({
        model: isAudio ? MODEL_FLASH : MODEL_LITE,
        contents,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({ ...data, modelUsed });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 11. Roleplay Final Summary Card
  app.post('/api/ai/roleplay/summary', async (req: Request, res: Response) => {
    try {
      const { level = 'A2', scenarioTitle, history } = req.body as {
        level?: string;
        scenarioTitle: string;
        history: Array<{ role: 'ai' | 'user'; text: string }>;
      };

      const systemInstruction = `Eres un evaluador de conversación en inglés para hispanohablantes estudiantes de desarrollo de software (nivel ${level}).
Analiza exclusivamente las intervenciones del estudiante en este diálogo de 5 turnos. Todas las explicaciones deben estar en ESPAÑOL claro.`;

      const dialogue = history
        .map((m) => `${m.role === 'ai' ? 'Interlocutor' : 'Estudiante'}: ${m.text}`)
        .join('\n');

      const prompt = `Escenario: ${scenarioTitle}
Diálogo completo:
${dialogue}

Entrega una tarjeta resumen en JSON con:
- fluencyScore (0-100)
- summaryEs: evaluación general de comunicación y naturalidad (2-3 frases).
- strengthsEs: 2 aciertos concretos del estudiante.
- keyCorrections: lista de errores reales detectados en las respuestas del estudiante (original, correction, explanationEs, category: "grammar" | "vocabulary" | "prepositions").
- nativeUpgrades: 2 frases que el estudiante dijo bien pero podrían sonar aún más nativas/profesionales (original, upgrade, noteEs).`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          fluencyScore: { type: Type.INTEGER },
          summaryEs: { type: Type.STRING },
          strengthsEs: { type: Type.ARRAY, items: { type: Type.STRING } },
          keyCorrections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING, description: 'grammar | vocabulary | prepositions' },
                original: { type: Type.STRING },
                correction: { type: Type.STRING },
                explanationEs: { type: Type.STRING },
              },
              required: ['category', 'original', 'correction', 'explanationEs'],
            },
          },
          nativeUpgrades: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                original: { type: Type.STRING },
                upgrade: { type: Type.STRING },
                noteEs: { type: Type.STRING },
              },
              required: ['original', 'upgrade', 'noteEs'],
            },
          },
        },
        required: ['fluencyScore', 'summaryEs', 'strengthsEs', 'keyCorrections', 'nativeUpgrades'],
      };

      const { data, modelUsed } = await generateStructured<Record<string, unknown>>({
        model: MODEL_LITE,
        fallbackModel: MODEL_FLASH,
        contents: prompt,
        systemInstruction,
        responseSchema: schema,
      });

      res.json({ ...data, modelUsed });
    } catch (err) {
      handleApiError(res, err);
    }
  });
}
