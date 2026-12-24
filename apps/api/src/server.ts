import { createServer } from 'node:http';
import { createApp } from './app';
import { loadEnv } from './config/env';
import { connectDatabase, disconnectDatabase, isDatabaseReady } from './db/connection';
import { createLogger } from './lib/logger';

const SHUTDOWN_TIMEOUT_MS = 10_000;

const env = loadEnv(process.env);
const logger = createLogger(env);

try {
  await connectDatabase(env.MONGODB_URI, logger);
} catch (error) {
  logger.fatal({ err: error }, 'Could not connect to the database');
  process.exit(1);
}

const server = createServer(createApp({ logger, webOrigin: env.WEB_ORIGIN, isDatabaseReady }));
server.on('error', (error) => {
  logger.fatal({ err: error }, 'Could not start the server');
  process.exit(1);
});
server.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, 'API started');
});

let stopping = false;

/** Finishes open requests, then closes the database. Forced after a timeout. */
function shutdown(signal: string): void {
  if (stopping) return;
  stopping = true;
  logger.info({ signal }, 'Shutting down');

  setTimeout(() => {
    logger.error('Shutdown took too long');
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS).unref();

  server.close(() => {
    disconnectDatabase()
      .then(() => process.exit(0))
      .catch((error: unknown) => {
        logger.error({ err: error }, 'Database did not close cleanly');
        process.exit(1);
      });
  });
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
