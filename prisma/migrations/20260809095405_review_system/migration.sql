-- CreateEnum
CREATE TYPE "review_request_status" AS ENUM ('PENDING', 'SENT', 'FAILED', 'SUBMITTED');

-- CreateEnum
CREATE TYPE "review_status" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "review_requests" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "jobSheetId" TEXT NOT NULL,
    "customerName" TEXT NOT NULL,
    "customerEmail" TEXT NOT NULL,
    "customerPhone" TEXT NOT NULL,
    "status" "review_request_status" NOT NULL DEFAULT 'PENDING',
    "emailSentAt" TIMESTAMP(3),
    "whatsappSentAt" TIMESTAMP(3),
    "whatsappError" TEXT,
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "review_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reviews" (
    "id" TEXT NOT NULL,
    "reviewRequestId" TEXT NOT NULL,
    "jobSheetId" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "overallRating" INTEGER NOT NULL,
    "crewRating" INTEGER NOT NULL,
    "punctualityRating" INTEGER,
    "careRating" INTEGER,
    "valueRating" INTEGER,
    "comment" TEXT,
    "wouldRecommend" BOOLEAN NOT NULL,
    "consentToDisplay" BOOLEAN NOT NULL DEFAULT true,
    "status" "review_status" NOT NULL DEFAULT 'PENDING',
    "moderatedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reviews_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "review_requests_token_key" ON "review_requests"("token");

-- CreateIndex
CREATE UNIQUE INDEX "review_requests_jobSheetId_key" ON "review_requests"("jobSheetId");

-- CreateIndex
CREATE UNIQUE INDEX "reviews_reviewRequestId_key" ON "reviews"("reviewRequestId");

-- CreateIndex
CREATE UNIQUE INDEX "reviews_jobSheetId_key" ON "reviews"("jobSheetId");

-- CreateIndex
CREATE INDEX "reviews_status_idx" ON "reviews"("status");

-- CreateIndex
CREATE INDEX "reviews_createdAt_idx" ON "reviews"("createdAt");

-- AddForeignKey
ALTER TABLE "review_requests" ADD CONSTRAINT "review_requests_jobSheetId_fkey" FOREIGN KEY ("jobSheetId") REFERENCES "job_sheets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_reviewRequestId_fkey" FOREIGN KEY ("reviewRequestId") REFERENCES "review_requests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
