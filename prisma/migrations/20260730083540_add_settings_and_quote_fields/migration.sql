/*
  Warnings:

  - You are about to drop the column `needsPackingService` on the `quote_requests` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "packing_option" AS ENUM ('NONE', 'MATERIALS_ONLY', 'FULL_PACK');

-- CreateEnum
CREATE TYPE "time_window" AS ENUM ('MORNING', 'AFTERNOON', 'FLEXIBLE');

-- AlterTable
ALTER TABLE "contact_messages" ADD COLUMN     "read" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "quote_requests" DROP COLUMN "needsPackingService",
ADD COLUMN     "dropNarrowAccess" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "hasPets" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "highValueItemsNote" TEXT,
ADD COLUMN     "needsRubbishRemoval" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "packingOption" "packing_option" NOT NULL DEFAULT 'NONE',
ADD COLUMN     "pickupNarrowAccess" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "preferredTimeWindow" "time_window" NOT NULL DEFAULT 'FLEXIBLE';

-- CreateTable
CREATE TABLE "site_settings" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "tagline" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "addressLine1" TEXT NOT NULL,
    "addressLocality" TEXT NOT NULL,
    "addressPostcode" TEXT NOT NULL,
    "hours" JSONB NOT NULL,
    "facebookUrl" TEXT,
    "instagramUrl" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "site_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "contact_messages_read_idx" ON "contact_messages"("read");
