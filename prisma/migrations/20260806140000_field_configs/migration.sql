-- CreateTable
CREATE TABLE "field_configs" (
    "id" TEXT NOT NULL,
    "step" TEXT NOT NULL,
    "fieldKey" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "required" BOOLEAN NOT NULL DEFAULT true,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "field_configs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "field_configs_fieldKey_key" ON "field_configs"("fieldKey");

-- CreateIndex
CREATE INDEX "field_configs_step_idx" ON "field_configs"("step");

-- CreateIndex
CREATE INDEX "field_configs_step_sortOrder_idx" ON "field_configs"("step", "sortOrder");
