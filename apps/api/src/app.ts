import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { Logger } from 'pino';
import { errorHandler, notFound } from './http/error-handler';
import { apiRateLimit } from './http/rate-limit';
import { requestLogger } from './http/request-logger';

interface AppDependencies {
  logger: Logger;
  webOrigin: string;
  isDatabaseReady: () => boolean;
}

export function createApp({ logger, webOrigin, isDatabaseReady }: AppDependencies): Express {
  const app = express();

  app.use(requestLogger(logger));
  app.use(helmet());
  app.use(cors({ origin: [webOrigin], credentials: true }));

  app.get('/health/live', (_req, res) => {
    res.json({ status: 'live' });
  });

  app.get('/health/ready', (_req, res) => {
    const ready = isDatabaseReady();
    res.status(ready ? 200 : 503).json({ status: ready ? 'ready' : 'not_ready' });
  });

  app.use(apiRateLimit());
  app.use(express.json({ limit: '100kb' }));

  // Product routes will go here.

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
