-- AlterTable
ALTER TABLE "quote_requests" ADD COLUMN     "vatEnabled" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "vatRatePercent" DOUBLE PRECISION NOT NULL DEFAULT 20;

-- CreateTable
CREATE TABLE "pricing_settings" (
    "id" TEXT NOT NULL,
    "rates" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pricing_settings_pkey" PRIMARY KEY ("id")
);
