-- CreateEnum
CREATE TYPE "quote_status" AS ENUM ('NEW', 'CONTACTED', 'QUOTED', 'BOOKED', 'DECLINED', 'COMPLETED');

-- CreateEnum
CREATE TYPE "property_type" AS ENUM ('FLAT', 'HOUSE');

-- CreateTable
CREATE TABLE "admin_users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admin_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "site_settings" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "tagline" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "whatsappNumber" TEXT,
    "addressLine1" TEXT,
    "addressLocality" TEXT,
    "addressPostcode" TEXT,
    "hours" JSONB NOT NULL,
    "facebookUrl" TEXT,
    "instagramUrl" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "site_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quote_requests" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "moveDate" TIMESTAMP(3),
    "propertyType" "property_type" NOT NULL,
    "bedrooms" INTEGER NOT NULL,
    "pickupAddress" TEXT NOT NULL,
    "pickupPostcode" TEXT NOT NULL,
    "pickupFloor" INTEGER NOT NULL DEFAULT 0,
    "pickupHasLift" BOOLEAN NOT NULL DEFAULT false,
    "pickupParkingAvailable" BOOLEAN NOT NULL DEFAULT true,
    "pickupParkingDistanceMeters" INTEGER NOT NULL DEFAULT 0,
    "dropAddress" TEXT NOT NULL,
    "dropPostcode" TEXT NOT NULL,
    "dropFloor" INTEGER NOT NULL DEFAULT 0,
    "dropHasLift" BOOLEAN NOT NULL DEFAULT false,
    "dropParkingAvailable" BOOLEAN NOT NULL DEFAULT true,
    "dropParkingDistanceMeters" INTEGER NOT NULL DEFAULT 0,
    "needsDisassembly" BOOLEAN NOT NULL DEFAULT false,
    "itemsForAssembly" TEXT,
    "fullInventory" TEXT NOT NULL,
    "status" "quote_status" NOT NULL DEFAULT 'NEW',
    "source" TEXT NOT NULL DEFAULT 'website',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "quote_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contact_messages" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "message" TEXT NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contact_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "admin_users_email_key" ON "admin_users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "quote_requests_reference_key" ON "quote_requests"("reference");

-- CreateIndex
CREATE INDEX "quote_requests_status_idx" ON "quote_requests"("status");

-- CreateIndex
CREATE INDEX "quote_requests_createdAt_idx" ON "quote_requests"("createdAt");

-- CreateIndex
CREATE INDEX "contact_messages_createdAt_idx" ON "contact_messages"("createdAt");

-- CreateIndex
CREATE INDEX "contact_messages_read_idx" ON "contact_messages"("read");
