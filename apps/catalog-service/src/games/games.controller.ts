import { Controller } from '@nestjs/common';
import { MessagePattern, Payload, RpcException } from '@nestjs/microservices';
import { z } from 'zod';

import { GamesService } from './games.service.js';

// shortcut: schéma local, à déplacer dans packages/schemas quand l'api l'utilisera
const getGamesByIdsSchema = z.object({
  ids: z.array(z.number().int().positive()).max(500),
});

@Controller()
export class GamesController {
  constructor(private readonly games: GamesService) {}

  @MessagePattern('catalog.getGamesByIds')
  getGamesByIds(@Payload() payload: unknown) {
    const parsed = getGamesByIdsSchema.safeParse(payload);
    if (!parsed.success) {
      throw new RpcException({ status: 400, message: z.prettifyError(parsed.error) });
    }
    return this.games.findByIds(parsed.data.ids);
  }
}
