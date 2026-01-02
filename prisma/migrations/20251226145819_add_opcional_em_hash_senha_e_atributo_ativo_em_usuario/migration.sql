-- AlterTable
ALTER TABLE "Usuario" ADD COLUMN     "ativo" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "hash_senha" DROP NOT NULL;
