/*
  Warnings:

  - You are about to drop the column `id_foto` on the `Carro` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[id_carro]` on the table `Foto` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `id_carro` to the `Foto` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Carro" DROP CONSTRAINT "Carro_id_foto_fkey";

-- DropIndex
DROP INDEX "Carro_id_foto_key";

-- AlterTable
ALTER TABLE "Carro" DROP COLUMN "id_foto";

-- AlterTable
ALTER TABLE "Foto" ADD COLUMN     "id_carro" INTEGER NOT NULL,
ALTER COLUMN "id_cloudinary" SET DATA TYPE TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Foto_id_carro_key" ON "Foto"("id_carro");

-- AddForeignKey
ALTER TABLE "Foto" ADD CONSTRAINT "Foto_id_carro_fkey" FOREIGN KEY ("id_carro") REFERENCES "Carro"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
