-- AlterEnum
ALTER TYPE "AuditAction" ADD VALUE 'USER_BANNED';
ALTER TYPE "AuditAction" ADD VALUE 'USER_UNBANNED';
ALTER TYPE "AuditAction" ADD VALUE 'USER_DATA_EXPORTED';
ALTER TYPE "AuditAction" ADD VALUE 'USER_DELETED';
ALTER TYPE "AuditAction" ADD VALUE 'DEFAULT_CATEGORY_ADDED';
ALTER TYPE "AuditAction" ADD VALUE 'DEFAULT_CATEGORY_REMOVED';

-- AlterTable
ALTER TABLE "Users" ADD COLUMN "banned_at" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "DefaultCategories" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DefaultCategories_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DefaultCategories_name_key" ON "DefaultCategories"("name");

-- CreateIndex
CREATE INDEX "AuditLogs_created_at_idx" ON "AuditLogs"("created_at");
