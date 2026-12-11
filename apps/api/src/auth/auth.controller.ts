import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { z } from 'zod';

import { AuthService, REFRESH_TTL_MS } from './auth.service.js';
import { type AuthedRequest, JwtGuard } from './jwt.guard.js';

// shortcut: schémas locaux, à déplacer dans packages/schemas quand le front les importera
const loginSchema = z.object({
  email: z.email().max(254).toLowerCase(),
  password: z.string().min(1).max(128),
});
const registerSchema = loginSchema.extend({
  username: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_-]{3,30}$/, '3 à 30 caractères : lettres, chiffres, _ ou -'),
  password: z.string().min(8, '8 caractères minimum').max(128),
});

function parse<T>(schema: z.ZodType<T>, body: unknown): T {
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new BadRequestException(z.prettifyError(parsed.error));
  return parsed.data;
}

// Refresh token en cookie httpOnly : le JS du front ne peut pas le lire (protège contre le XSS).
const COOKIE = 'refresh_token';
const cookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  path: '/api/auth',
} as const;

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  async register(@Body() body: unknown, @Res({ passthrough: true }) res: Response) {
    return this.withCookie(res, await this.auth.register(parse(registerSchema, body)));
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body() body: unknown, @Res({ passthrough: true }) res: Response) {
    return this.withCookie(res, await this.auth.login(parse(loginSchema, body)));
  }

  @Post('refresh')
  @HttpCode(200)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token: unknown = req.cookies?.[COOKIE];
    if (typeof token !== 'string') throw new UnauthorizedException('Session expirée');
    return this.withCookie(res, await this.auth.refresh(token));
  }

  @Post('logout')
  @HttpCode(204)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token: unknown = req.cookies?.[COOKIE];
    if (typeof token === 'string') await this.auth.logout(token);
    res.clearCookie(COOKIE, cookieOptions);
  }

  @Get('me')
  @UseGuards(JwtGuard)
  me(@Req() req: AuthedRequest) {
    return this.auth.me(req.user.sub);
  }

  private withCookie(res: Response, { refreshToken, ...session }: { refreshToken: string } & object) {
    res.cookie(COOKIE, refreshToken, { ...cookieOptions, maxAge: REFRESH_TTL_MS });
    return session;
  }
}
