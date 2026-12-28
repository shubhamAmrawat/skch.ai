import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { Logger } from 'pino';
import { errorHandler, notFound } from './http/error-handler';
import { apiRateLimit } from './http/rate-limit';
import { requestLogger } from './http/request-logger';
import type { LibraryRepository } from './library/library.repository';
import { libraryRoutes } from './library/library.routes';
import { createLibraryService } from './library/library.service';

interface AppDependencies {
  logger: Logger;
  webOrigin: string;
  isDatabaseReady: () => boolean;
  libraryRepository: LibraryRepository;
}

export function createApp({
  logger,
  webOrigin,
  isDatabaseReady,
  libraryRepository,
}: AppDependencies): Express {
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
  app.use('/v1/components', libraryRoutes(createLibraryService(libraryRepository)));
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
