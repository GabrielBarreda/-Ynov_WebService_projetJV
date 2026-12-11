import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { PrismaService } from '../prisma.service.js';
import { GamesService } from './games.service.js';

// Test d'intégration : nécessite la base du docker-compose (DATABASE_URL dans .env).
// Ids hors de la plage IGDB pour ne pas toucher aux données du seed.
const GAME_ID = 900_000_001;
const GENRE_ID = 900_000_001;

describe('GamesService (base réelle)', () => {
  const prisma = new PrismaService();
  const service = new GamesService(prisma);

  beforeAll(async () => {
    await prisma.game.create({
      data: {
        id: GAME_ID,
        slug: 'test-game-catalog-spec',
        name: 'Test Game',
        genres: { create: { id: GENRE_ID, slug: 'test-genre-catalog-spec', name: 'Test' } },
      },
    });
  });

  afterAll(async () => {
    await prisma.game.delete({ where: { id: GAME_ID } });
    await prisma.genre.delete({ where: { id: GENRE_ID } });
    await prisma.$disconnect();
  });

  it('renvoie les jeux trouvés avec leurs genres et ignore les ids inconnus', async () => {
    const games = await service.findByIds([GAME_ID, 999_999_999]);

    expect(games).toHaveLength(1);
    expect(games[0]?.name).toBe('Test Game');
    expect(games[0]?.genres.map((genre) => genre.slug)).toEqual(['test-genre-catalog-spec']);
    expect(games[0]?.platforms).toEqual([]);
  });

  it('renvoie une liste vide si aucun id ne correspond', async () => {
    await expect(service.findByIds([999_999_999])).resolves.toEqual([]);
  });
});
