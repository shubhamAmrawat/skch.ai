import { createApp } from './app';
import { loadEnv } from './config/env';
import { connectDatabase, isDatabaseReady, disconnectDatabase } from './db/connection';
import { createLogger } from './lib/logger';
import { libraryRepository } from './library/library.repository';
const env = loadEnv(process.env);
const logger = createLogger(env);

await connectDatabase(env.MONGODB_URI);
logger.info('Database Connected Successfully');

const app = createApp({ logger, webOrigin: env.WEB_ORIGIN, isDatabaseReady, libraryRepository });

const server = app.listen(env.PORT, (error) => {
  if (error) throw error;
  logger.info(`API running on http://localhost:${env.PORT} `);
});

function shutdown(signal: string): void {
  logger.info(`${signal} received, shutting down`);

  setTimeout(() => {
    logger.error('Shutdown took too long, forcing exit');
    process.exit(1);
  }, 10_000).unref();

  server.close(() => {
    logger.info('All requests finished');
    void disconnectDatabase().then(() => {
      logger.info('Database disconnected');
    });
  });
}

process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
