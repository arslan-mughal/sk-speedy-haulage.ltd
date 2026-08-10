/**
 * Domain types for the review system. A ReviewRequest is created (and sent
 * by email/WhatsApp) automatically the moment a job sheet is marked
 * COMPLETED — see requestReviewForJob(). The customer submits against it
 * once, via the public token link, producing a Review that starts PENDING
 * and only appears on the public site once an admin approves it.
 */

export const REVIEW_REQUEST_STATUSES = ["PENDING", "SENT", "FAILED", "SUBMITTED"] as const;
export type ReviewRequestStatus = (typeof REVIEW_REQUEST_STATUSES)[number];

export const REVIEW_STATUSES = ["PENDING", "APPROVED", "REJECTED"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

/** The rating categories shown on the public review form, in display order. */
export const REVIEW_CATEGORIES = [
  { key: "overallRating", label: "Overall service", required: true },
  { key: "crewRating", label: "Crew professionalism & behaviour", required: true },
  { key: "punctualityRating", label: "Punctuality", required: false },
  { key: "careRating", label: "Care taken with your belongings", required: false },
  { key: "valueRating", label: "Value for money", required: false },
] as const;
export type ReviewCategoryKey = (typeof REVIEW_CATEGORIES)[number]["key"];

export interface ReviewRequestRecord {
  id: string;
  token: string;
  jobSheetId: string;
  jobNumber: string;

  customerName: string;
  customerEmail: string;
  customerPhone: string;

  status: ReviewRequestStatus;
  emailSentAt?: string;
  whatsappSentAt?: string;
  whatsappError?: string;
  expiresAt?: string;

  createdAt: string;
  updatedAt: string;
}

export interface ReviewSubmissionInput {
  displayName: string;
  overallRating: number;
  crewRating: number;
  punctualityRating?: number;
  careRating?: number;
  valueRating?: number;
  comment?: string;
  wouldRecommend: boolean;
  consentToDisplay: boolean;
}

export interface ReviewRecord extends ReviewSubmissionInput {
  id: string;
  reviewRequestId: string;
  jobSheetId: string;
  status: ReviewStatus;
  moderatedAt?: string;
  createdAt: string;

  // Convenience fields joined in for the admin list — not stored on Review.
  jobNumber?: string;
  customerEmail?: string;
}

/** Average of whichever rating categories the customer actually filled in. */
export function averageRating(review: Pick<ReviewRecord, ReviewCategoryKey>): number {
  const values = REVIEW_CATEGORIES.map((c) => review[c.key]).filter((v): v is number => typeof v === "number");
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}
