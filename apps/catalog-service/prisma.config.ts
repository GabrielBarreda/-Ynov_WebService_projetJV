import { defineConfig } from 'prisma/config';

try {
  process.loadEnvFile();
} catch {
  // pas de .env : les variables viennent de l'environnement (docker, CI)
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // process.env plutôt que env() : `prisma generate` doit marcher sans base
    url: process.env.DATABASE_URL,
  },
});
