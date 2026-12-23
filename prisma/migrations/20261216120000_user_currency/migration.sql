-- CreateEnum
CREATE TYPE "Currency" AS ENUM ('NPR', 'JPY');

-- AlterTable
ALTER TABLE "Users" ADD COLUMN "currency" "Currency" NOT NULL DEFAULT 'NPR';
