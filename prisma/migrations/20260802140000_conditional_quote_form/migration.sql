-- AlterEnum
ALTER TYPE "property_type" ADD VALUE 'OFFICE';

-- CreateEnum
CREATE TYPE "office_size" AS ENUM ('SMALL', 'MEDIUM', 'LARGE');

-- CreateEnum
CREATE TYPE "packing_type" AS ENUM ('FULL', 'PARTIAL', 'MATERIALS_ONLY');

-- RenameColumn (fullInventory becomes an optional free-text "notes" field —
-- structured selections now live in the new inventoryItems JSON column)
ALTER TABLE "quote_requests" RENAME COLUMN "fullInventory" TO "notes";
ALTER TABLE "quote_requests" ALTER COLUMN "notes" DROP NOT NULL;

-- RenameColumn (bedrooms is now property-type specific)
ALTER TABLE "quote_requests" RENAME COLUMN "bedrooms" TO "houseBedrooms";
ALTER TABLE "quote_requests" ALTER COLUMN "houseBedrooms" DROP NOT NULL;

-- AlterTable: relax now-optional parking distance columns
ALTER TABLE "quote_requests" ALTER COLUMN "pickupParkingDistanceMeters" DROP NOT NULL;
ALTER TABLE "quote_requests" ALTER COLUMN "pickupParkingDistanceMeters" DROP DEFAULT;
ALTER TABLE "quote_requests" ALTER COLUMN "dropParkingDistanceMeters" DROP NOT NULL;
ALTER TABLE "quote_requests" ALTER COLUMN "dropParkingDistanceMeters" DROP DEFAULT;

-- AlterTable: new house/flat/office/inventory/service columns
ALTER TABLE "quote_requests"
  ADD COLUMN "houseFloors" INTEGER,
  ADD COLUMN "hasGarage" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "hasGarden" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "flatBedrooms" INTEGER,
  ADD COLUMN "hasBalcony" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "officeSize" "office_size",
  ADD COLUMN "deskCount" INTEGER,
  ADD COLUMN "hasItEquipment" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "hasMeetingRoom" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "approxDistanceMiles" INTEGER,
  ADD COLUMN "inventoryItems" JSONB,
  ADD COLUMN "boxesEstimate" TEXT,
  ADD COLUMN "packingService" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "packingType" "packing_type",
  ADD COLUMN "hasFragileItems" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "fragileDetails" TEXT;
