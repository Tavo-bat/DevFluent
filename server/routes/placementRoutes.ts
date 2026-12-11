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

export function registerPlacementRoutes(app: Express) {
  // 1. Placement Test Generation (25 progressive CEFR questions: 5 per level A1-C1)
  app.post('/api/ai/placement/generate', async (req: Request, res: Response) => {
    try {
      const { contextMode = 'mixed' } = req.body as { contextMode?: ContextMode };
      const systemInstruction = `Eres un examinador certificado del MCER (CEFR) experto en inglés para hispanohablantes estudiantes de análisis y desarrollo de software.
Todas las instrucciones van en ESPAÑOL claro, natural y lingüísticamente exacto. El contenido evaluado va en INGLÉS natural y auténtico.
REGLA DE PRECISIÓN LINGÜÍSTICA OBLIGATORIA:
- Nunca llames "verbo auxiliar" al verbo "to be" cuando actúa como verbo principal (por ejemplo en "I am a backend developer", "She is at the office" o "They are ready": ahí es el verbo principal "to be"; solo es auxiliar cuando acompaña a otro verbo como en "I am working" o en voz pasiva).
- Usa consignas gramaticalmente exactas y directas (ej. "Completa con la forma correcta del verbo to be", "Elige la preposición adecuada", "Completa con el tiempo verbal correcto").
- NO incluyas pistas ni ayudas que delaten la respuesta correcta.
${buildContextPrompt(contextMode)}`;

      const prompt = `Genera un Test de Nivel Inicial progresivo de EXACTAMENTE 25 preguntas ordenadas de menor a mayor dificultad (estándar Cambridge Placement / EF SET):
- 5 preguntas de nivel A1 (q1 a q5)
- 5 preguntas de nivel A2 (q6 a q10)
- 5 preguntas de nivel B1 (q11 a q15)
- 5 preguntas de nivel B2 (q16 a q20)
- 5 preguntas de nivel C1 (q21 a q25)

En cada bloque de 5 preguntas, evalúa distintas áreas (Gramática, Vocabulario, Preposiciones, Phrasal verbs, Uso natural) y combina:
- 3 preguntas de selección múltiple (type: "multiple_choice") con EXACTAMENTE 4 opciones plausibles en "options" (donde expectedAnswer coincide exactamente con la opción correcta).
- 2 preguntas de respuesta escrita breve (mezcla entre "fill_blank", "error_correction" y "translation"), con "options": [].

REGLAS DE CALIDAD:
- Mantén cada enunciado conciso, claro, sin errores de terminología gramatical y 100% alineado al contexto elegido.
- Sin pistas (no reveles el tiempo verbal exacto ni des pistas que regalen la respuesta).
- Sin repeticiones entre preguntas y sin inglés genérico de turista.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                targetLevel: { type: Type.STRING, description: 'Exactamente A1, A2, B1, B2 o C1' },
                type: {
                  type: Type.STRING,
                  description: 'multiple_choice, fill_blank, error_correction, o translation',
                },
                skillTagEs: {
                  type: Type.STRING,
                  description: 'Etiqueta corta en español: Gramática, Vocabulario, Preposiciones, Phrasal verbs o Uso natural',
                },
                instructionEs: { type: Type.STRING, description: 'Consigna clara, precisa y sin pistas en español' },
                promptText: {
                  type: Type.STRING,
                  description: 'Frase con hueco ___, frase con error o frase en español a traducir',
                },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '4 opciones solo cuando type es multiple_choice; arreglo vacío [] en los demás tipos',
                },
                expectedAnswer: { type: Type.STRING, description: 'Respuesta correcta exacta en inglés' },
              },
              required: [
                'id',
                'targetLevel',
                'type',
                'skillTagEs',
                'instructionEs',
                'promptText',
                'options',
                'expectedAnswer',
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

  // 2. Placement Test Evaluation
  app.post('/api/ai/placement/evaluate', async (req: Request, res: Response) => {
    try {
      const { contextMode = 'mixed', submissions } = req.body as {
        contextMode?: ContextMode;
        submissions: Array<{
          targetLevel: string;
          type: string;
          promptText: string;
          expectedAnswer: string;
          userAnswer: string;
        }>;
      };

      const systemInstruction = `Eres un evaluador certificado del MCER (CEFR) especializado en hispanohablantes que estudian desarrollo de software.
Sé justo, preciso y alentador: en preguntas escritas acepta sinónimos y contracciones naturales en inglés; en selección múltiple valida la opción correcta.
Cuando una respuesta sea "(omitida - no estoy seguro)" o "(sin respuesta)", márcala como isCorrect: false y ofrece una explicación breve y clara de la respuesta correcta (el usuario eligió no adivinar al azar).
Cuida la precisión lingüística en tus explicaciones (por ejemplo, nunca llames "verbo auxiliar" al verbo "to be" cuando es verbo principal).
Responde siempre en ESPAÑOL. Mantén cada feedbackEs en 1 frase corta y concreta para que el reporte de 25 preguntas sea ágil y fácil de leer.`;

      const prompt = `Evalúa este test de nivelación MCER de ${submissions.length} preguntas (${contextMode}):
${JSON.stringify(submissions)}

Criterio de ubicación MCER:
- Analiza el dominio progresivo por nivel (A1, A2, B1, B2, C1). Un nivel se considera consolidado cuando acierta al menos 4 de 5 preguntas de ese nivel (o 75%+) de forma consistente.
- Las preguntas marcadas como "(omitida - no estoy seguro)" indican honestamente el techo actual del estudiante: úsalas para ubicar con exactitud el nivel donde debe comenzar su ruta.
- Recomienda el nivel adecuado donde el estudiante debe iniciar su ruta (A1, A2, B1, B2 o C1).
- Devuelve: recommendedLevel, scorePercent (0-100), summaryEs (2-3 frases claras), strengthsEs (2-3 puntos), focusAreasEs (2-3 puntos), y itemResults con exactamente ${submissions.length} elementos en el mismo orden.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          recommendedLevel: { type: Type.STRING, description: 'Exactamente A1, A2, B1, B2 o C1' },
          scorePercent: { type: Type.INTEGER },
          summaryEs: { type: Type.STRING },
          strengthsEs: { type: Type.ARRAY, items: { type: Type.STRING } },
          focusAreasEs: { type: Type.ARRAY, items: { type: Type.STRING } },
          itemResults: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                targetLevel: { type: Type.STRING },
                isCorrect: { type: Type.BOOLEAN },
                betterAnswer: { type: Type.STRING },
                feedbackEs: { type: Type.STRING },
              },
              required: ['targetLevel', 'isCorrect', 'betterAnswer', 'feedbackEs'],
            },
          },
        },
        required: ['recommendedLevel', 'scorePercent', 'summaryEs', 'strengthsEs', 'focusAreasEs', 'itemResults'],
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
