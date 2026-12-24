import { errorResponseSchema, readinessSchema } from '@sktch/shared';
import { pino } from 'pino';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

const webOrigin = 'http://localhost:3000';

function build(databaseReady = true) {
  return createApp({
    logger: pino({ level: 'silent' }),
    webOrigin,
    isDatabaseReady: () => Promise.resolve(databaseReady),
  });
}

describe('health', () => {
  it('is live even when the database is down', async () => {
    await request(build(false)).get('/health/live').expect(200);
  });

  it('is ready only when the database answers', async () => {
    const up = await request(build(true)).get('/health/ready').expect(200);
    expect(readinessSchema.parse(up.body).status).toBe('ready');

    const down = await request(build(false)).get('/health/ready').expect(503);
    expect(readinessSchema.parse(down.body).checks.database).toBe(false);
  });
});

describe('security defaults', () => {
  it('hides the framework and sends security headers', async () => {
    const res = await request(build()).get('/health/live');
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['content-security-policy']).toBeDefined();
  });

  it('allows only the web app to read responses from a browser', async () => {
    const ours = await request(build()).get('/health/live').set('Origin', webOrigin);
    expect(ours.headers['access-control-allow-origin']).toBe(webOrigin);

    const other = await request(build()).get('/health/live').set('Origin', 'https://evil.example');
    expect(other.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('ignores a request id sent by the client', async () => {
    const res = await request(build()).get('/health/live').set('X-Request-Id', 'forged');
    expect(res.headers['x-request-id']).not.toBe('forged');
  });
});

describe('errors', () => {
  it('answers an unknown address in the shared error format', async () => {
    const res = await request(build()).get('/nope').expect(404);
    const { error } = errorResponseSchema.parse(res.body);
    expect(error.code).toBe('NOT_FOUND');
    expect(error.requestId).toBe(res.headers['x-request-id']);
  });

  it('rejects broken JSON', async () => {
    const res = await request(build()).post('/x').type('json').send('{"a":').expect(400);
    expect(errorResponseSchema.parse(res.body).error.code).toBe('BAD_REQUEST');
  });

  it('rejects a body over 100 KB', async () => {
    const res = await request(build())
      .post('/x')
      .send({ a: 'x'.repeat(110_000) })
      .expect(413);
    expect(errorResponseSchema.parse(res.body).error.code).toBe('PAYLOAD_TOO_LARGE');
  });

  it('never leaks internal details', async () => {
    const app = createApp({
      logger: pino({ level: 'silent' }),
      webOrigin,
      isDatabaseReady: () => Promise.reject(new Error('password=hunter2')),
    });
    const res = await request(app).get('/health/ready').expect(500);
    expect(errorResponseSchema.parse(res.body).error.code).toBe('INTERNAL');
    expect(JSON.stringify(res.body)).not.toContain('hunter2');
  });
});
