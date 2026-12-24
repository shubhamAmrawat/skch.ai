import { randomUUID } from 'node:crypto';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { Logger } from 'pino';
import { pinoHttp } from 'pino-http';
import { healthRoutes } from './health/health.routes';
import { errorHandler, notFound, REQUEST_ID_HEADER } from './http/error-handler';

export interface AppDependencies {
  logger: Logger;
  webOrigin: string;
  isDatabaseReady: () => Promise<boolean>;
}

/** Builds the app without starting it, so tests can use it without a port or a database. */
export function createApp({ logger, webOrigin, isDatabaseReady }: AppDependencies): Express {
  const app = express();

  app.use(
    pinoHttp({
      logger,
      // Always our own id: a client must not be able to write into the logs.
      genReqId: (_req, res) => {
        const id = randomUUID();
        res.setHeader(REQUEST_ID_HEADER, id);
        return id;
      },
    }),
  );
  app.use(helmet());
  app.use(cors({ origin: [webOrigin], credentials: true }));
  app.use(express.json({ limit: '100kb' }));

  app.use('/health', healthRoutes(isDatabaseReady));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
