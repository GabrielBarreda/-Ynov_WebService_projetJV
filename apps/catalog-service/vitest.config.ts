import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.spec.ts'],
    // charge .env (DATABASE_URL) pour les tests qui touchent la base
    env: loadEnv('test', process.cwd(), ''),
  },
});
