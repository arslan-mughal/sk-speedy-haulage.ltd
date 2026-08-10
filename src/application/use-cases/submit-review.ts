import type { ReviewRepository } from "@/application/ports/review-repository";
import type { ReviewRecord, ReviewSubmissionInput } from "@/domain/entities/review";

export class ReviewRequestNotFoundError extends Error {
  constructor() {
    super("Review link not found");
  }
}

export class ReviewAlreadySubmittedError extends Error {
  constructor() {
    super("A review has already been submitted for this link");
  }
}

export class ReviewRequestExpiredError extends Error {
  constructor() {
    super("This review link has expired");
  }
}

export async function submitReview(
  repository: ReviewRepository,
  token: string,
  input: ReviewSubmissionInput
): Promise<ReviewRecord> {
  const request = await repository.findRequestByToken(token);
  if (!request) throw new ReviewRequestNotFoundError();
  if (request.status === "SUBMITTED") throw new ReviewAlreadySubmittedError();
  if (request.expiresAt && new Date(request.expiresAt) < new Date()) throw new ReviewRequestExpiredError();

  return repository.submit(request.id, request.jobSheetId, input);
}
