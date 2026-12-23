-- AlterTable
ALTER TABLE "Debts" ADD COLUMN "currency" "Currency" NOT NULL DEFAULT 'NPR';

-- existing debts were shown in their owner's currency: keep them that way
UPDATE "Debts" d SET "currency" = u."currency" FROM "Users" u WHERE d."userId" = u."id";
