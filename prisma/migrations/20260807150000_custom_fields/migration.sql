-- Admin-created custom fields (on top of the fixed FieldConfig catalog) and
-- the JSON column that stores their submitted answers on each quote
-- request. The room-by-room inventory checklist itself needs no schema
-- change — it already lives in the generic quote_options table (see
-- INVENTORY_OPTION_GROUPS in src/domain/entities/quote-option.ts), which
-- has no group column constraint to update.

-- CreateTable
CREATE TABLE "custom_fields" (
    "id" TEXT NOT NULL,
    "step" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "options" JSONB,
    "required" BOOLEAN NOT NULL DEFAULT false,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "custom_fields_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "custom_fields_key_key" ON "custom_fields"("key");

-- CreateIndex
CREATE INDEX "custom_fields_step_idx" ON "custom_fields"("step");

-- CreateIndex
CREATE INDEX "custom_fields_step_sortOrder_idx" ON "custom_fields"("step", "sortOrder");

-- AlterTable
ALTER TABLE "quote_requests" ADD COLUMN "customFieldValues" JSONB;
