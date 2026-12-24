import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/server.ts'],
  format: ['esm'],
  target: 'node22',
  sourcemap: true,
  clean: true,
  // Shared code is TypeScript source inside this repo, so it is bundled in.
  noExternal: ['@sktch/shared'],
});
