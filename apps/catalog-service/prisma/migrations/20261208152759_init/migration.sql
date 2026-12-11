-- CreateEnum
CREATE TYPE "external_source" AS ENUM ('STEAM');

-- CreateTable
CREATE TABLE "games" (
    "id" INTEGER NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "summary" TEXT,
    "cover_image_id" TEXT,
    "first_release_date" TIMESTAMP(3),
    "total_rating" DOUBLE PRECISION,

    CONSTRAINT "games_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "genres" (
    "id" INTEGER NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "genres_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "platforms" (
    "id" INTEGER NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "abbreviation" TEXT,

    CONSTRAINT "platforms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "external_ids" (
    "source" "external_source" NOT NULL,
    "uid" TEXT NOT NULL,
    "game_id" INTEGER NOT NULL,

    CONSTRAINT "external_ids_pkey" PRIMARY KEY ("source","uid")
);

-- CreateTable
CREATE TABLE "_game_genres" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_game_genres_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_game_platforms" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_game_platforms_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "games_slug_key" ON "games"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "genres_slug_key" ON "genres"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "platforms_slug_key" ON "platforms"("slug");

-- CreateIndex
CREATE INDEX "external_ids_game_id_idx" ON "external_ids"("game_id");

-- CreateIndex
CREATE INDEX "_game_genres_B_index" ON "_game_genres"("B");

-- CreateIndex
CREATE INDEX "_game_platforms_B_index" ON "_game_platforms"("B");

-- AddForeignKey
ALTER TABLE "external_ids" ADD CONSTRAINT "external_ids_game_id_fkey" FOREIGN KEY ("game_id") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_game_genres" ADD CONSTRAINT "_game_genres_A_fkey" FOREIGN KEY ("A") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_game_genres" ADD CONSTRAINT "_game_genres_B_fkey" FOREIGN KEY ("B") REFERENCES "genres"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_game_platforms" ADD CONSTRAINT "_game_platforms_A_fkey" FOREIGN KEY ("A") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_game_platforms" ADD CONSTRAINT "_game_platforms_B_fkey" FOREIGN KEY ("B") REFERENCES "platforms"("id") ON DELETE CASCADE ON UPDATE CASCADE;
