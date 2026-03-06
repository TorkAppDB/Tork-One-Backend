/*
  Warnings:

  - Made the column `id_foto` on table `Carro` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "Carro" DROP CONSTRAINT "Carro_id_foto_fkey";

-- AlterTable
ALTER TABLE "Carro" ALTER COLUMN "id_foto" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "Carro" ADD CONSTRAINT "Carro_id_foto_fkey" FOREIGN KEY ("id_foto") REFERENCES "Foto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
