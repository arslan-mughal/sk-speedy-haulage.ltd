import { z } from "zod";

const rating = z.number().int().min(1).max(5);

export const reviewSubmissionSchema = z.object({
  displayName: z.string().trim().min(1, "Enter a name to display with your review").max(60),
  overallRating: rating,
  crewRating: rating,
  punctualityRating: rating.optional(),
  careRating: rating.optional(),
  valueRating: rating.optional(),
  comment: z.string().trim().max(2000).optional(),
  wouldRecommend: z.boolean(),
  consentToDisplay: z.boolean(),
});

export const reviewModerationSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
});
