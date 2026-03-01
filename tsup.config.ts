import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/server.ts'],
  format: ['esm'],
  platform: 'node',
  target: 'node20',
  outExtension: () => ({ js: '.mjs' }),
  outDir: 'dist',
  clean: true,
  shims: true,
  minify: false,
  sourcemap: true,
});
