import express from 'express';
import cors from 'cors';
import routes from './routes';
import { notFound, errorHandler } from './middleware/error';
import { config } from './config';

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) =>
    res.json({ status: 'ok', llmMode: config.llm.mock ? 'mock' : 'live' })
  );

  app.use('/api', routes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
