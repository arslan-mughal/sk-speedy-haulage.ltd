import { NextResponse } from "next/server";
import { PrismaReviewRepository } from "@/infrastructure/repositories/prisma-review-repository";
import { reviewSubmissionSchema } from "@/application/dto/review-schema";
import {
  submitReview,
  ReviewRequestNotFoundError,
  ReviewAlreadySubmittedError,
  ReviewRequestExpiredError,
} from "@/application/use-cases/submit-review";
import { checkSpamGuard, HONEYPOT_FIELD_NAME, FORM_TIMESTAMP_FIELD_NAME } from "@/lib/spam-protection";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/get-client-ip";

const repository = new PrismaReviewRepository();

const RATE_LIMIT = { limit: 5, windowMs: 60 * 60 * 1000 }; // 5 submissions/hour/IP

/**
 * Public — no admin session. The token itself (unguessable, see
 * generateReviewToken) is what authorizes this request; there's no
 * customer account to check against.
 */
export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  const ip = getClientIp(request);
  const rateLimit = checkRateLimit(`review:${ip}`, RATE_LIMIT);
  if (rateLimit.limited) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const rawBody = body as Record<string, unknown>;
  const spamCheck = checkSpamGuard({
    honeypot: rawBody[HONEYPOT_FIELD_NAME],
    formRenderedAt: rawBody[FORM_TIMESTAMP_FIELD_NAME],
  });
  if (spamCheck.spam) {
    console.warn(`Review form: spam guard rejected submission (${spamCheck.reason})`);
    return NextResponse.json(
      { error: "Something went wrong submitting your review. Please refresh the page and try again." },
      { status: 422 }
    );
  }

  const parsed = reviewSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid review", issues: parsed.error.issues }, { status: 422 });
  }

  try {
    await submitReview(repository, token, parsed.data);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    if (error instanceof ReviewRequestNotFoundError) {
      return NextResponse.json({ error: "This review link isn't valid." }, { status: 404 });
    }
    if (error instanceof ReviewAlreadySubmittedError) {
      return NextResponse.json({ error: "A review has already been submitted for this link." }, { status: 409 });
    }
    if (error instanceof ReviewRequestExpiredError) {
      return NextResponse.json({ error: "This review link has expired." }, { status: 410 });
    }
    console.error("Failed to submit review", error);
    return NextResponse.json({ error: "Something went wrong submitting your review. Please try again." }, { status: 500 });
  }
}
