import { Router } from 'express';
import { z } from 'zod';
import { parseInput } from '../http/parse-input';
import type { LibraryService } from './library.service';

const listQuery = z.object({ category: z.string().min(1).max(50).optional() });
const slugParams = z.object({ slug: z.string().regex(/^[a-z0-9-]{1,80}$/, 'is not valid') });

export function libraryRoutes(service: LibraryService): Router {
  const router = Router();

  router.get('/', async (req, res) => {
    const { category } = parseInput(listQuery, req.query);
    res.json({ components: await service.list(category) });
  });

  router.get('/:slug', async (req, res) => {
    const { slug } = parseInput(slugParams, req.params);
    res.json({ component: await service.getBySlug(slug) });
  });

  return router;
}
