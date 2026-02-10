/*
  Warnings:

  - You are about to drop the `Foto` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[id_foto_customizada]` on the table `Carro` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "ModeloFotoCarro" AS ENUM ('MODELO_FOGO', 'MODELO_RAIO', 'MODELO_VELOCIMETRO');

-- DropForeignKey
ALTER TABLE "Foto" DROP CONSTRAINT "Foto_id_carro_fkey";

-- AlterTable
ALTER TABLE "Carro" ADD COLUMN     "id_foto_customizada" INTEGER,
ADD COLUMN     "id_foto_modelo" INTEGER;

-- DropTable
DROP TABLE "Foto";

-- CreateTable
CREATE TABLE "FotoCustomizada" (
    "id" SERIAL NOT NULL,
    "id_cloudinary" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "id_carro" INTEGER NOT NULL,

    CONSTRAINT "FotoCustomizada_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FotoModelo" (
    "id" SERIAL NOT NULL,
    "modelo_id" "ModeloFotoCarro" NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "id_cloudinary" TEXT NOT NULL,
    "url" TEXT NOT NULL,

    CONSTRAINT "FotoModelo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FotoCustomizada_id_carro_key" ON "FotoCustomizada"("id_carro");

-- CreateIndex
CREATE UNIQUE INDEX "FotoModelo_modelo_id_key" ON "FotoModelo"("modelo_id");

-- CreateIndex
CREATE UNIQUE INDEX "Carro_id_foto_customizada_key" ON "Carro"("id_foto_customizada");

-- AddForeignKey
ALTER TABLE "Carro" ADD CONSTRAINT "Carro_id_foto_modelo_fkey" FOREIGN KEY ("id_foto_modelo") REFERENCES "FotoModelo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FotoCustomizada" ADD CONSTRAINT "FotoCustomizada_id_carro_fkey" FOREIGN KEY ("id_carro") REFERENCES "Carro"("id") ON DELETE CASCADE ON UPDATE CASCADE;
