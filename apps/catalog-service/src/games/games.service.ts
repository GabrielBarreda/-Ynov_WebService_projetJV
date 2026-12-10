import { Injectable } from '@nestjs/common';

import { PrismaService } from '../prisma.service.js';

@Injectable()
export class GamesService {
  constructor(private readonly prisma: PrismaService) {}

  /** Les ids inconnus sont ignorés : l'appelant reçoit seulement les jeux trouvés. */
  findByIds(ids: number[]) {
    return this.prisma.game.findMany({
      where: { id: { in: ids } },
      include: { genres: true, platforms: true },
    });
  }
}
