# catalog-service

Micro-service NATS (pas de HTTP) qui possède le catalogue de jeux : base `catalog`, données IGDB, liens Steam.

## Lancer en local

```bash
docker compose up -d                 # à la racine : Postgres + NATS
cp .env.example .env                 # dans apps/catalog-service, ajuster les ports si besoin
pnpm exec prisma migrate dev         # crée les tables
pnpm exec prisma db seed             # 100 jeux IGDB (ignoré si la base est déjà remplie)
pnpm start:dev
pnpm test                            # nécessite la base (test d'intégration)
```

## Messages NATS

| Pattern | Payload | Réponse |
|---|---|---|
| `catalog.getGamesByIds` | `{ ids: number[] }` (500 max) | jeux trouvés avec genres et plateformes, ids inconnus ignorés |
