import { pino } from 'pino';
import request from 'supertest';
import { expect, it } from 'vitest';
import { createApp } from '../src/app';

function buildApp(databaseReady = true) {
  return createApp({
    logger: pino({ level: 'silent' }),
    webOrigin: 'http://localhost:3000',
    isDatabaseReady: () => databaseReady,
    libraryRepository: {
      list: () => Promise.resolve([]),
      findBySlug: () => Promise.resolve(null),
    },
  });
}

it('says not ready when the database is down', async () => {
  await request(buildApp(true)).get('/health/ready').expect(200);
  await request(buildApp(false)).get('/health/ready').expect(503);
});

it('answers 404 for a component that does not exist', async () => {
  const response = await request(buildApp()).get('/v1/components/unknown').expect(404);

  expect(response.body).toMatchObject({ error: { code: 'NOT_FOUND' } });
});

it('answers 400 for a component name that is not valid', async () => {
  await request(buildApp()).get('/v1/components/Bad$Name').expect(400);
});

it('blocks the 101st request in a minute', async () => {
  const app = buildApp();
  for (let i = 0; i < 100; i++) await request(app).get('/nope').expect(404);

  await request(app).get('/nope').expect(429);
});
