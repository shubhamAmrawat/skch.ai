import { Router } from 'express';
import type { Readiness } from '@sktch/shared';

export function healthRoutes(isDatabaseReady: () => Promise<boolean>): Router {
  const router = Router();

  // The process is running.
  router.get('/live', (_req, res) => {
    res.json({ status: 'live' });
  });

  // The process can serve real requests.
  router.get('/ready', async (_req, res) => {
    const database = await isDatabaseReady();
    const body: Readiness = { status: database ? 'ready' : 'not_ready', checks: { database } };
    res.status(database ? 200 : 503).json(body);
  });

  return router;
}
