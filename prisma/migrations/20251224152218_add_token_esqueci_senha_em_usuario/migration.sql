/*
  Warnings:

  - You are about to drop the column `id_carro` on the `Setup` table. All the data in the column will be lost.
  - Added the required column `id_usuario` to the `Setup` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Setup" DROP CONSTRAINT "Setup_id_carro_fkey";

-- AlterTable
ALTER TABLE "Setup" DROP COLUMN "id_carro",
ADD COLUMN     "id_usuario" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Usuario" ADD COLUMN     "token_esqueci_senha" TEXT;

-- AddForeignKey
ALTER TABLE "Setup" ADD CONSTRAINT "Setup_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
