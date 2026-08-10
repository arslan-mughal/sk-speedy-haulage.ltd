import { randomBytes } from "node:crypto";
import { prisma } from "@/infrastructure/db/prisma";
import type { ReviewRepository, ListReviewsArgs, ListReviewsResult } from "@/application/ports/review-repository";
import type {
  ReviewRequestRecord,
  ReviewRecord,
  ReviewSubmissionInput,
  ReviewStatus,
  ReviewRequestStatus,
} from "@/domain/entities/review";
import type { Prisma, ReviewRequest as PrismaReviewRequest, Review as PrismaReview } from "@prisma/client";

type ReviewRequestWithJob = PrismaReviewRequest & { jobSheet: { jobNumber: string } };
type ReviewWithJoins = PrismaReview & {
  reviewRequest: { jobSheet: { jobNumber: string; customerEmail: string } };
};

function generateReviewToken(): string {
  // 256 bits, URL-safe — this token IS the access control for the public
  // review page, so it needs to be infeasible to guess, not just unique.
  return randomBytes(32).toString("base64url");
}

// How long a customer has to leave a review after their move, from the
// moment the request is sent. Long enough that a delayed unpack or a
// holiday doesn't shut someone out, short enough that the review still
// reflects a fresh memory of the move.
const REVIEW_REQUEST_VALIDITY_DAYS = 90;

function toRequestRecord(row: ReviewRequestWithJob): ReviewRequestRecord {
  return {
    id: row.id,
    token: row.token,
    jobSheetId: row.jobSheetId,
    jobNumber: row.jobSheet.jobNumber,
    customerName: row.customerName,
    customerEmail: row.customerEmail,
    customerPhone: row.customerPhone,
    status: row.status as ReviewRequestStatus,
    emailSentAt: row.emailSentAt ? row.emailSentAt.toISOString() : undefined,
    whatsappSentAt: row.whatsappSentAt ? row.whatsappSentAt.toISOString() : undefined,
    whatsappError: row.whatsappError ?? undefined,
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : undefined,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toReviewRecord(row: PrismaReview, joins?: { jobNumber?: string; customerEmail?: string }): ReviewRecord {
  return {
    id: row.id,
    reviewRequestId: row.reviewRequestId,
    jobSheetId: row.jobSheetId,
    displayName: row.displayName,
    overallRating: row.overallRating,
    crewRating: row.crewRating,
    punctualityRating: row.punctualityRating ?? undefined,
    careRating: row.careRating ?? undefined,
    valueRating: row.valueRating ?? undefined,
    comment: row.comment ?? undefined,
    wouldRecommend: row.wouldRecommend,
    consentToDisplay: row.consentToDisplay,
    status: row.status as ReviewStatus,
    moderatedAt: row.moderatedAt ? row.moderatedAt.toISOString() : undefined,
    createdAt: row.createdAt.toISOString(),
    jobNumber: joins?.jobNumber,
    customerEmail: joins?.customerEmail,
  };
}

export class PrismaReviewRepository implements ReviewRepository {
  async createRequest(jobSheetId: string): Promise<ReviewRequestRecord> {
    const job = await prisma.jobSheet.findUniqueOrThrow({ where: { id: jobSheetId } });

    const MAX_ATTEMPTS = 5;
    let lastError: unknown;
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      try {
        const row = await prisma.reviewRequest.create({
          data: {
            token: generateReviewToken(),
            jobSheetId,
            customerName: job.customerName,
            customerEmail: job.customerEmail,
            customerPhone: job.customerPhone,
            expiresAt: new Date(Date.now() + REVIEW_REQUEST_VALIDITY_DAYS * 24 * 60 * 60 * 1000),
          },
          include: { jobSheet: { select: { jobNumber: true } } },
        });
        return toRequestRecord(row);
      } catch (error) {
        const isTokenCollision =
          error instanceof Error &&
          "code" in error &&
          (error as { code?: string; meta?: { target?: string[] } }).code === "P2002" &&
          (error as { meta?: { target?: string[] } }).meta?.target?.includes("token");
        if (!isTokenCollision) throw error;
        lastError = error;
      }
    }
    throw lastError;
  }

  async findRequestByJobSheetId(jobSheetId: string): Promise<ReviewRequestRecord | null> {
    const row = await prisma.reviewRequest.findUnique({
      where: { jobSheetId },
      include: { jobSheet: { select: { jobNumber: true } } },
    });
    return row ? toRequestRecord(row) : null;
  }

  async findRequestByToken(token: string): Promise<ReviewRequestRecord | null> {
    const row = await prisma.reviewRequest.findUnique({
      where: { token },
      include: { jobSheet: { select: { jobNumber: true } } },
    });
    return row ? toRequestRecord(row) : null;
  }

  async markRequestSent(
    id: string,
    { emailSentAt, whatsappSentAt, whatsappError }: { emailSentAt?: Date; whatsappSentAt?: Date; whatsappError?: string }
  ): Promise<void> {
    await prisma.reviewRequest.update({
      where: { id },
      data: {
        status: "SENT",
        ...(emailSentAt ? { emailSentAt } : {}),
        ...(whatsappSentAt ? { whatsappSentAt } : {}),
        ...(whatsappError !== undefined ? { whatsappError } : {}),
      },
    });
  }

  async markRequestFailed(id: string, whatsappError?: string): Promise<void> {
    await prisma.reviewRequest.update({
      where: { id },
      data: { status: "FAILED", ...(whatsappError !== undefined ? { whatsappError } : {}) },
    });
  }

  async submit(reviewRequestId: string, jobSheetId: string, input: ReviewSubmissionInput): Promise<ReviewRecord> {
    const [review] = await prisma.$transaction([
      prisma.review.create({
        data: {
          reviewRequestId,
          jobSheetId,
          displayName: input.displayName,
          overallRating: input.overallRating,
          crewRating: input.crewRating,
          punctualityRating: input.punctualityRating,
          careRating: input.careRating,
          valueRating: input.valueRating,
          comment: input.comment,
          wouldRecommend: input.wouldRecommend,
          consentToDisplay: input.consentToDisplay,
        },
      }),
      prisma.reviewRequest.update({ where: { id: reviewRequestId }, data: { status: "SUBMITTED" } }),
    ]);
    return toReviewRecord(review);
  }

  async findById(id: string): Promise<ReviewRecord | null> {
    const row = (await prisma.review.findUnique({
      where: { id },
      include: { reviewRequest: { include: { jobSheet: { select: { jobNumber: true, customerEmail: true } } } } },
    })) as ReviewWithJoins | null;
    if (!row) return null;
    return toReviewRecord(row, {
      jobNumber: row.reviewRequest.jobSheet.jobNumber,
      customerEmail: row.reviewRequest.jobSheet.customerEmail,
    });
  }

  async list({ status, page, pageSize }: ListReviewsArgs): Promise<ListReviewsResult> {
    const where: Prisma.ReviewWhereInput = status ? { status } : {};

    const [rows, total] = await Promise.all([
      prisma.review.findMany({
        where,
        include: { reviewRequest: { include: { jobSheet: { select: { jobNumber: true, customerEmail: true } } } } },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.review.count({ where }),
    ]);

    const records = (rows as ReviewWithJoins[]).map((row) =>
      toReviewRecord(row, {
        jobNumber: row.reviewRequest.jobSheet.jobNumber,
        customerEmail: row.reviewRequest.jobSheet.customerEmail,
      })
    );

    return { records, total };
  }

  async updateStatus(id: string, status: ReviewStatus): Promise<ReviewRecord> {
    const row = await prisma.review.update({ where: { id }, data: { status, moderatedAt: new Date() } });
    return toReviewRecord(row);
  }

  async countPending(): Promise<number> {
    return prisma.review.count({ where: { status: "PENDING" } });
  }

  async listPublic(limit: number): Promise<ReviewRecord[]> {
    const rows = await prisma.review.findMany({
      where: { status: "APPROVED", consentToDisplay: true },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return rows.map((row) => toReviewRecord(row));
  }

  async publicSummary(): Promise<{ averageOverall: number; count: number }> {
    const result = await prisma.review.aggregate({
      where: { status: "APPROVED", consentToDisplay: true },
      _avg: { overallRating: true },
      _count: true,
    });
    return { averageOverall: result._avg.overallRating ?? 0, count: result._count };
  }
}
