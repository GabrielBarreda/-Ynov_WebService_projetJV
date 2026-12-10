import { RpcException } from '@nestjs/microservices';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GamesController } from './games.controller.js';
import { GamesService } from './games.service.js';

describe('GamesController', () => {
  const findByIds = vi.fn();
  let controller: GamesController;

  beforeEach(async () => {
    findByIds.mockReset().mockResolvedValue([]);
    const moduleRef = await Test.createTestingModule({
      controllers: [GamesController],
      providers: [{ provide: GamesService, useValue: { findByIds } }],
    }).compile();
    controller = moduleRef.get(GamesController);
  });

  it('transmet les ids valides au service', async () => {
    await controller.getGamesByIds({ ids: [1020, 1942] });
    expect(findByIds).toHaveBeenCalledWith([1020, 1942]);
  });

  it.each([
    ['payload absent', undefined],
    ['ids pas un tableau', { ids: '1020' }],
    ['id négatif', { ids: [-1] }],
    ['id décimal', { ids: [1.5] }],
    ['plus de 500 ids', { ids: Array.from({ length: 501 }, (_, index) => index + 1) }],
  ])('refuse un payload invalide (%s)', (_label, payload) => {
    expect(() => controller.getGamesByIds(payload)).toThrow(RpcException);
    expect(findByIds).not.toHaveBeenCalled();
  });
});
