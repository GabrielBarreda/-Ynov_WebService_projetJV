import { NestFactory } from '@nestjs/core';
import { type MicroserviceOptions, Transport } from '@nestjs/microservices';

import { AppModule } from './app.module.js';

// Micro-service NATS uniquement : pas de serveur HTTP, c'est l'api qui expose les routes.
const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
  transport: Transport.NATS,
  options: {
    servers: [process.env.NATS_URL ?? 'nats://localhost:4222'],
    // queue group : avec plusieurs réplicas, un seul traite chaque message
    queue: 'catalog',
  },
});
await app.listen();
