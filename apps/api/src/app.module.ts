import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AuthController } from './auth/auth.controller.js';
import { AuthService } from './auth/auth.service.js';
import { JwtGuard } from './auth/jwt.guard.js';
import { PrismaService } from './prisma.service.js';

const { JWT_PRIVATE_KEY, JWT_PUBLIC_KEY } = process.env;
if (!JWT_PRIVATE_KEY || !JWT_PUBLIC_KEY) {
  throw new Error('JWT_PRIVATE_KEY / JWT_PUBLIC_KEY manquants : `pnpm --silent gen:keys >> .env`');
}

@Module({
  imports: [
    // Asymétrique : la clé privée signe, la clé publique vérifie. ES256 forcé à la vérification
    // pour refuser un token signé avec un autre algo (ex. HS256 avec la clé publique comme secret).
    JwtModule.register({
      privateKey: JWT_PRIVATE_KEY,
      publicKey: JWT_PUBLIC_KEY,
      signOptions: { algorithm: 'ES256', expiresIn: '15m' },
      verifyOptions: { algorithms: ['ES256'] },
    }),
  ],
  controllers: [AuthController],
  providers: [PrismaService, AuthService, JwtGuard],
})
export class AppModule {}
