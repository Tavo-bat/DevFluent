import express, { type Request, type Response } from 'express';
import { MODEL_FLASH, MODEL_LITE } from './ai/geminiClient.ts';
import { registerDictionaryRoutes } from './routes/dictionaryRoutes.ts';
import { registerPlacementRoutes } from './routes/placementRoutes.ts';
import { registerPracticeRoutes } from './routes/practiceRoutes.ts';
import { registerReadingRoutes } from './routes/readingRoutes.ts';
import { registerSkillsRoutes } from './routes/skillsRoutes.ts';

export function createApiApp() {
  const app = express();
  app.use(express.json({ limit: '16mb' }));

  app.get(['/api/health', '/health'], (_req: Request, res: Response) => {
    res.json({
      ok: true,
      hasServerKey: Boolean(process.env.GEMINI_API_KEY),
      models: {
        lite: MODEL_LITE,
        flash: MODEL_FLASH,
      },
    });
  });

  registerDictionaryRoutes(app);
  registerPlacementRoutes(app);
  registerPracticeRoutes(app);
  registerReadingRoutes(app);
  registerSkillsRoutes(app);

  return app;
}

export const apiApp = createApiApp();
export default apiApp;
