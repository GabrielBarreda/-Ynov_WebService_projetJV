import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';

import { AppModule } from './app.module.js';

const app = await NestFactory.create(AppModule);
// préfixe /api : même chemin derrière nginx et derrière le proxy Vite du front
app.setGlobalPrefix('api');
app.use(cookieParser());
await app.listen(process.env.PORT ?? 3000);
