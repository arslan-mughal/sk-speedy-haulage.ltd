import type {
  ReviewRequestRecord,
  ReviewRecord,
  ReviewSubmissionInput,
  ReviewStatus,
  ReviewRequestStatus,
} from "@/domain/entities/review";

export interface ListReviewsArgs {
  status?: ReviewStatus;
  page: number;
  pageSize: number;
}

export interface ListReviewsResult {
  records: ReviewRecord[];
  total: number;
}

export interface ReviewRepository {
  // --- review requests -----------------------------------------------
  createRequest(jobSheetId: string): Promise<ReviewRequestRecord>;
  findRequestByJobSheetId(jobSheetId: string): Promise<ReviewRequestRecord | null>;
  findRequestByToken(token: string): Promise<ReviewRequestRecord | null>;
  markRequestSent(id: string, args: { emailSentAt?: Date; whatsappSentAt?: Date; whatsappError?: string }): Promise<void>;
  markRequestFailed(id: string, whatsappError?: string): Promise<void>;

  // --- reviews ----------------------------------------------------------
  submit(reviewRequestId: string, jobSheetId: string, input: ReviewSubmissionInput): Promise<ReviewRecord>;
  findById(id: string): Promise<ReviewRecord | null>;
  list(args: ListReviewsArgs): Promise<ListReviewsResult>;
  updateStatus(id: string, status: ReviewStatus): Promise<ReviewRecord>;
  /** Count of reviews awaiting moderation — for the admin nav badge. */
  countPending(): Promise<number>;

  /** Approved + consented reviews for public display, most recent first. */
  listPublic(limit: number): Promise<ReviewRecord[]>;
  /** Average overall rating + count across every approved review — for a "4.9 from 120 reviews" summary. */
  publicSummary(): Promise<{ averageOverall: number; count: number }>;
}

export type { ReviewRequestStatus };
