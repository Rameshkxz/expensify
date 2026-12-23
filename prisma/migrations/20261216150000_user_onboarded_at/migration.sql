-- AlterTable
ALTER TABLE "Users" ADD COLUMN "onboarded_at" TIMESTAMP(3);

-- existing users already set up their account; only new sign-ups see /welcome
UPDATE "Users" SET "onboarded_at" = "created_at";
