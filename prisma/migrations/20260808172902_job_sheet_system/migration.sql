-- CreateEnum
CREATE TYPE "job_status" AS ENUM ('DRAFT', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "job_stage" AS ENUM ('PRE_MOVE', 'LOADING', 'TRANSIT', 'UNLOADING', 'COMPLETION');

-- CreateEnum
CREATE TYPE "job_crew_role" AS ENUM ('LEAD', 'DRIVER', 'PORTER');

-- CreateEnum
CREATE TYPE "job_photo_category" AS ENUM ('BEFORE', 'AFTER', 'DAMAGE', 'OTHER');

-- CreateEnum
CREATE TYPE "job_signature_type" AS ENUM ('CUSTOMER', 'CREW');

-- AlterTable
ALTER TABLE "quote_options" RENAME CONSTRAINT "crew_options_pkey" TO "quote_options_pkey";

-- CreateTable
CREATE TABLE "crew_members" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "title" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "crew_members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vehicles" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "registration" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "capacity" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vehicles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_sheets" (
    "id" TEXT NOT NULL,
    "jobNumber" TEXT NOT NULL,
    "quoteRequestId" TEXT,
    "customerName" TEXT NOT NULL,
    "customerEmail" TEXT NOT NULL,
    "customerPhone" TEXT NOT NULL,
    "propertyType" "property_type" NOT NULL,
    "moveDate" TIMESTAMP(3),
    "scheduledStart" TIMESTAMP(3),
    "scheduledEnd" TIMESTAMP(3),
    "pickupAddress" TEXT NOT NULL,
    "pickupPostcode" TEXT NOT NULL,
    "pickupFloor" INTEGER NOT NULL DEFAULT 0,
    "pickupHasLift" BOOLEAN NOT NULL DEFAULT false,
    "pickupParkingAvailable" BOOLEAN NOT NULL DEFAULT true,
    "pickupParkingDistanceMeters" INTEGER,
    "dropAddress" TEXT NOT NULL,
    "dropPostcode" TEXT NOT NULL,
    "dropFloor" INTEGER NOT NULL DEFAULT 0,
    "dropHasLift" BOOLEAN NOT NULL DEFAULT false,
    "dropParkingAvailable" BOOLEAN NOT NULL DEFAULT true,
    "dropParkingDistanceMeters" INTEGER,
    "approxDistanceMiles" INTEGER,
    "inventoryItems" JSONB,
    "boxesEstimate" TEXT,
    "customFieldValues" JSONB,
    "needsDisassembly" BOOLEAN NOT NULL DEFAULT false,
    "itemsForAssembly" TEXT,
    "packingService" BOOLEAN NOT NULL DEFAULT false,
    "packingType" TEXT,
    "packingTypeLabel" TEXT,
    "hasFragileItems" BOOLEAN NOT NULL DEFAULT false,
    "fragileDetails" TEXT,
    "checklist" JSONB,
    "internalNotes" TEXT,
    "crewNotes" TEXT,
    "status" "job_status" NOT NULL DEFAULT 'DRAFT',
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "job_sheets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_crew_assignments" (
    "id" TEXT NOT NULL,
    "jobSheetId" TEXT NOT NULL,
    "crewId" TEXT NOT NULL,
    "role" "job_crew_role" NOT NULL DEFAULT 'PORTER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "job_crew_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_vehicle_assignments" (
    "id" TEXT NOT NULL,
    "jobSheetId" TEXT NOT NULL,
    "vehicleId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "job_vehicle_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_time_logs" (
    "id" TEXT NOT NULL,
    "jobSheetId" TEXT NOT NULL,
    "crewId" TEXT NOT NULL,
    "stage" "job_stage" NOT NULL,
    "clockIn" TIMESTAMP(3) NOT NULL,
    "clockOut" TIMESTAMP(3),
    "notes" TEXT,

    CONSTRAINT "job_time_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_photos" (
    "id" TEXT NOT NULL,
    "jobSheetId" TEXT NOT NULL,
    "category" "job_photo_category" NOT NULL DEFAULT 'OTHER',
    "dataUrl" TEXT NOT NULL,
    "caption" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "job_photos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_signatures" (
    "id" TEXT NOT NULL,
    "jobSheetId" TEXT NOT NULL,
    "type" "job_signature_type" NOT NULL,
    "signedName" TEXT NOT NULL,
    "dataUrl" TEXT NOT NULL,
    "signedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "job_signatures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_charges" (
    "id" TEXT NOT NULL,
    "jobSheetId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "amountPence" INTEGER NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "job_charges_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "crew_members_active_idx" ON "crew_members"("active");

-- CreateIndex
CREATE UNIQUE INDEX "vehicles_registration_key" ON "vehicles"("registration");

-- CreateIndex
CREATE INDEX "vehicles_active_idx" ON "vehicles"("active");

-- CreateIndex
CREATE UNIQUE INDEX "job_sheets_jobNumber_key" ON "job_sheets"("jobNumber");

-- CreateIndex
CREATE UNIQUE INDEX "job_sheets_quoteRequestId_key" ON "job_sheets"("quoteRequestId");

-- CreateIndex
CREATE INDEX "job_sheets_status_idx" ON "job_sheets"("status");

-- CreateIndex
CREATE INDEX "job_sheets_scheduledStart_idx" ON "job_sheets"("scheduledStart");

-- CreateIndex
CREATE UNIQUE INDEX "job_crew_assignments_jobSheetId_crewId_key" ON "job_crew_assignments"("jobSheetId", "crewId");

-- CreateIndex
CREATE UNIQUE INDEX "job_vehicle_assignments_jobSheetId_vehicleId_key" ON "job_vehicle_assignments"("jobSheetId", "vehicleId");

-- CreateIndex
CREATE INDEX "job_time_logs_jobSheetId_idx" ON "job_time_logs"("jobSheetId");

-- CreateIndex
CREATE INDEX "job_photos_jobSheetId_idx" ON "job_photos"("jobSheetId");

-- CreateIndex
CREATE INDEX "job_signatures_jobSheetId_idx" ON "job_signatures"("jobSheetId");

-- CreateIndex
CREATE INDEX "job_charges_jobSheetId_idx" ON "job_charges"("jobSheetId");

-- AddForeignKey
ALTER TABLE "job_sheets" ADD CONSTRAINT "job_sheets_quoteRequestId_fkey" FOREIGN KEY ("quoteRequestId") REFERENCES "quote_requests"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_crew_assignments" ADD CONSTRAINT "job_crew_assignments_jobSheetId_fkey" FOREIGN KEY ("jobSheetId") REFERENCES "job_sheets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_crew_assignments" ADD CONSTRAINT "job_crew_assignments_crewId_fkey" FOREIGN KEY ("crewId") REFERENCES "crew_members"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_vehicle_assignments" ADD CONSTRAINT "job_vehicle_assignments_jobSheetId_fkey" FOREIGN KEY ("jobSheetId") REFERENCES "job_sheets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_vehicle_assignments" ADD CONSTRAINT "job_vehicle_assignments_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "vehicles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_time_logs" ADD CONSTRAINT "job_time_logs_jobSheetId_fkey" FOREIGN KEY ("jobSheetId") REFERENCES "job_sheets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_time_logs" ADD CONSTRAINT "job_time_logs_crewId_fkey" FOREIGN KEY ("crewId") REFERENCES "crew_members"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_photos" ADD CONSTRAINT "job_photos_jobSheetId_fkey" FOREIGN KEY ("jobSheetId") REFERENCES "job_sheets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_signatures" ADD CONSTRAINT "job_signatures_jobSheetId_fkey" FOREIGN KEY ("jobSheetId") REFERENCES "job_sheets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_charges" ADD CONSTRAINT "job_charges_jobSheetId_fkey" FOREIGN KEY ("jobSheetId") REFERENCES "job_sheets"("id") ON DELETE CASCADE ON UPDATE CASCADE;
