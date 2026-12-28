import express, { type Express } from 'express';

interface AppDependencies {
  isDatabaseReady: () => boolean;
}
export function createApp({ isDatabaseReady }: AppDependencies): Express {
  const app = express();

  app.get('/health/live', (_req, res) => {
    res.json({ status: 'live' });
  });
  app.get('/health/ready', (_req, res) => {
    const ready = isDatabaseReady();
    res.status(ready ? 200 : 503).json({ status: ready ? 'ready' : 'not_ready' });
  });
  return app;
}
