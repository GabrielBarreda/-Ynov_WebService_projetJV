import { createHash, randomBytes } from 'node:crypto';

import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { Prisma, type User } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma.service.js';
import { hashPassword, verifyPassword } from './password.js';

export const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

/** Ce qui est signé dans l'access token (lu par les guards et transmis par NATS). */
export interface AccessPayload {
  sub: string;
  role: User['role'];
}

const publicUser = { id: true, email: true, username: true, role: true, createdAt: true } as const;

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

@Injectable()
export class AuthService {
  // hash calculé une fois : un email inconnu coûte le même temps qu'un mauvais mot de passe
  private readonly dummyHash = hashPassword('pas-un-vrai-mot-de-passe');

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register(data: { email: string; username: string; password: string }) {
    try {
      const user = await this.prisma.user.create({
        data: {
          email: data.email,
          username: data.username,
          passwordHash: await hashPassword(data.password),
        },
      });
      return this.createSession(user);
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictException('Cet email ou ce pseudo est déjà utilisé');
      }
      throw err;
    }
  }

  async login(data: { email: string; password: string }) {
    const user = await this.prisma.user.findUnique({ where: { email: data.email } });
    const ok = await verifyPassword(data.password, user?.passwordHash ?? (await this.dummyHash));
    if (!user || !ok) throw new UnauthorizedException('Email ou mot de passe incorrect');
    return this.createSession(user);
  }

  /** Rotation : l'ancien refresh token est révoqué, un nouveau est émis. */
  async refresh(token: string) {
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: sha256(token) },
      include: { user: true },
    });
    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Session expirée');
    }
    // updateMany conditionnel : deux refresh simultanés avec le même token, un seul gagne
    // shortcut: pas de détection de réutilisation (révoquer toutes les sessions), à ajouter avec la page "sessions"
    const { count } = await this.prisma.refreshToken.updateMany({
      where: { id: stored.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    if (count === 0) throw new UnauthorizedException('Session expirée');
    return this.createSession(stored.user);
  }

  async logout(token: string) {
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: sha256(token), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  me(userId: string) {
    return this.prisma.user.findUniqueOrThrow({ where: { id: userId }, select: publicUser });
  }

  private async createSession(user: User) {
    const refreshToken = randomBytes(32).toString('base64url');
    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: sha256(refreshToken),
        expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
      },
    });
    const payload: AccessPayload = { sub: user.id, role: user.role };
    return {
      accessToken: await this.jwt.signAsync(payload),
      refreshToken,
      user: { id: user.id, email: user.email, username: user.username, role: user.role, createdAt: user.createdAt },
    };
  }
}
