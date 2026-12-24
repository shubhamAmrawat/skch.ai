import { describe, expect, it } from 'vitest';
import { loadEnv } from '../src/config/env';

const valid = {
  WEB_ORIGIN: 'http://localhost:3000/',
  MONGODB_URI: 'mongodb://127.0.0.1:27017/test',
};

describe('loadEnv', () => {
  it('applies defaults and removes the trailing slash from the origin', () => {
    expect(loadEnv(valid)).toMatchObject({ PORT: 4000, WEB_ORIGIN: 'http://localhost:3000' });
  });

  it('names a bad variable without printing its value', () => {
    const load = () => loadEnv({ ...valid, MONGODB_URI: 'super-secret-value' });
    expect(load).toThrow(/MONGODB_URI/);
    expect(load).not.toThrow(/super-secret-value/);
  });

  it('refuses a wildcard origin', () => {
    expect(() => loadEnv({ ...valid, WEB_ORIGIN: '*' })).toThrow(/WEB_ORIGIN/);
  });
});
