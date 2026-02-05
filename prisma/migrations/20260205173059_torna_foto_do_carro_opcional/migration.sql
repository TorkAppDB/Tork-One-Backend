-- DropForeignKey
ALTER TABLE "Carro" DROP CONSTRAINT "Carro_id_foto_fkey";

-- AlterTable
ALTER TABLE "Carro" ALTER COLUMN "id_foto" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Carro" ADD CONSTRAINT "Carro_id_foto_fkey" FOREIGN KEY ("id_foto") REFERENCES "Foto"("id") ON DELETE SET NULL ON UPDATE CASCADE;
