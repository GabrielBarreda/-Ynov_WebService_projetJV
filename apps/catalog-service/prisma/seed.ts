import { readFile } from 'node:fs/promises';

import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from '../src/generated/prisma/client.js';

// 100 jeux populaires extraits d'IGDB, pour que la démo marche sans clés ni réseau.
interface SeedGame {
  id: number;
  slug: string;
  name: string;
  summary: string | null;
  coverImageId: string | null;
  firstReleaseDate: number | null; // timestamp Unix en secondes (format IGDB)
  totalRating: number | null;
  genres: { id: number; slug: string; name: string }[];
  platforms: { id: number; slug: string; name: string; abbreviation: string | null }[];
  steamAppIds: string[];
}

const games = JSON.parse(
  await readFile(new URL('seed/games.json', import.meta.url), 'utf8'),
) as SeedGame[];

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

if ((await prisma.game.count()) > 0) {
  console.log('Catalogue déjà rempli, seed ignoré.');
} else {
  for (const game of games) {
    await prisma.game.create({
      data: {
        id: game.id,
        slug: game.slug,
        name: game.name,
        summary: game.summary,
        coverImageId: game.coverImageId,
        firstReleaseDate:
          game.firstReleaseDate === null ? null : new Date(game.firstReleaseDate * 1000),
        totalRating: game.totalRating,
        genres: {
          connectOrCreate: game.genres.map((genre) => ({ where: { id: genre.id }, create: genre })),
        },
        platforms: {
          connectOrCreate: game.platforms.map((platform) => ({
            where: { id: platform.id },
            create: platform,
          })),
        },
        externalIds: {
          create: game.steamAppIds.map((uid) => ({ source: 'STEAM', uid })),
        },
      },
    });
  }
  console.log(`${games.length} jeux insérés.`);
}

await prisma.$disconnect();
