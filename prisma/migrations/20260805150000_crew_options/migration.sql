-- CreateTable
CREATE TABLE "crew_options" (
    "id" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "crew_options_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "crew_options_value_key" ON "crew_options"("value");

-- CreateIndex
CREATE INDEX "crew_options_enabled_idx" ON "crew_options"("enabled");

-- CreateIndex
CREATE INDEX "crew_options_sortOrder_idx" ON "crew_options"("sortOrder");

-- AlterTable
ALTER TABLE "quote_requests" ADD COLUMN "crewSize" TEXT;
ALTER TABLE "quote_requests" ADD COLUMN "crewSizeLabel" TEXT;
