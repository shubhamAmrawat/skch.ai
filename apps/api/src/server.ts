import { createApp } from './app';
import { loadEnv } from './config/env';
import { connectDatabase, isDatabaseReady, disconnectDatabase } from './db/connection';

const env = loadEnv(process.env);

await connectDatabase(env.MONGODB_URI);
console.log('Database Connected Successfully📖');

const app = createApp({ isDatabaseReady });

const server = app.listen(env.PORT, (error) => {
  if (error) throw error;
  console.log(`API running on http://localhost:${env.PORT} `);
});

function shutdown(signal: string): void {
  console.log(`${signal} received, shutting down`);

  setTimeout(() => {
    console.error('Shutdown took too long, forcing exit');
    process.exit(1);
  }, 10_000).unref();

  server.close(() => {
    console.log('All requests finished');
    void disconnectDatabase().then(() => {
      console.log('Database disconnected');
    });
  });
}

process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
