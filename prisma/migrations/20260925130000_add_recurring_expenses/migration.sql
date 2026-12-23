-- CreateEnum
CREATE TYPE "RecurringFrequencies" AS ENUM ('WEEKLY', 'MONTHLY');

-- CreateTable
CREATE TABLE "RecurringExpenses" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "title" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "description" TEXT NOT NULL,
    "transaction_type" "TransactionTypes" NOT NULL,
    "frequency" "RecurringFrequencies" NOT NULL,
    "start_date" TIMESTAMP(3) NOT NULL,
    "runs" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),
    "userId" UUID NOT NULL,
    "categoryId" UUID,

    CONSTRAINT "RecurringExpenses_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RecurringExpenses_userId_isActive_idx" ON "RecurringExpenses"("userId", "isActive");

-- AddForeignKey
ALTER TABLE "RecurringExpenses" ADD CONSTRAINT "RecurringExpenses_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecurringExpenses" ADD CONSTRAINT "RecurringExpenses_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;
