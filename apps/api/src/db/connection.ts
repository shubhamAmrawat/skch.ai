import { setTimeout as delay } from 'node:timers/promises';
import mongoose from 'mongoose';
import type { Logger } from 'pino';

const PING_TIMEOUT_MS = 2_000;

export async function connectDatabase(uri: string, logger: Logger): Promise<void> {
  mongoose.connection.on('disconnected', () => {
    logger.warn('Database disconnected');
  });
  mongoose.connection.on('error', (error: unknown) => {
    logger.error({ err: error }, 'Database error');
  });

  // Fail a query at once when the database is down, instead of holding it in memory.
  mongoose.set('bufferCommands', false);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });
  logger.info('Database connected');
}

/** Asks the database directly. A slow answer counts as not ready. */
export async function isDatabaseReady(): Promise<boolean> {
  const { db, readyState } = mongoose.connection;
  if (!db || readyState !== mongoose.ConnectionStates.connected) return false;

  const ping = db
    .admin()
    .ping()
    .then(
      () => true,
      () => false,
    );
  return Promise.race([ping, delay(PING_TIMEOUT_MS, false, { ref: false })]);
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
