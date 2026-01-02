/*
  Warnings:

  - Changed the type of `map_piggyback` on the `Setup` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "Setup" DROP COLUMN "map_piggyback",
ADD COLUMN     "map_piggyback" INTEGER NOT NULL;
