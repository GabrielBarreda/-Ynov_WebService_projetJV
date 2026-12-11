import { Module } from '@nestjs/common';

import { GamesController } from './games/games.controller.js';
import { GamesService } from './games/games.service.js';
import { PrismaService } from './prisma.service.js';

@Module({
  controllers: [GamesController],
  providers: [PrismaService, GamesService],
})
export class AppModule {}
