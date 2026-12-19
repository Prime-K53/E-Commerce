-- AlterTable
ALTER TABLE "CustomerUser" ADD COLUMN "resetTokenExpiresAt" DATETIME;
ALTER TABLE "CustomerUser" ADD COLUMN "resetTokenHash" TEXT;

