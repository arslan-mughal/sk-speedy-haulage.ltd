import type { ReviewRepository, ListReviewsArgs, ListReviewsResult } from "@/application/ports/review-repository";

export async function listReviews(repository: ReviewRepository, args: ListReviewsArgs): Promise<ListReviewsResult> {
  return repository.list(args);
}
