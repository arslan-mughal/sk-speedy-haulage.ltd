import { NextResponse } from "next/server";
import { quoteFormSchema } from "@/application/dto/quote-schema";
import { submitQuoteRequest } from "@/application/use-cases/submit-quote-request";
import { notifyQuoteRequest } from "@/application/use-cases/notify-quote-request";
import { PrismaQuoteRepository } from "@/infrastructure/repositories/prisma-quote-repository";
import { crewOptionRepository } from "@/infrastructure/repositories/crew-option-repository";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";
import { NodemailerMailer } from "@/infrastructure/email/nodemailer-mailer";
import { checkSpamGuard, HONEYPOT_FIELD_NAME, FORM_TIMESTAMP_FIELD_NAME } from "@/lib/spam-protection";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/get-client-ip";

const repository = new PrismaQuoteRepository();
const mailer = new NodemailerMailer();

const RATE_LIMIT = { limit: 5, windowMs: 60 * 60 * 1000 }; // 5 quote requests/hour/IP

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rateLimit = checkRateLimit(`quote:${ip}`, RATE_LIMIT);
  if (rateLimit.limited) {
    return NextResponse.json(
      { error: "Too many quote requests submitted. Please try again later." },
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
    if (spamCheck.reason === "honeypot") {
      // Don't tip off the bot — pretend the request succeeded with a
      // reference nobody will ever look up, but never persist or email it.
      console.warn("Quote wizard: honeypot triggered, discarding silently");
      return NextResponse.json({ reference: "N/A" }, { status: 201 });
    }
    console.warn(`Quote wizard: spam guard rejected submission (${spamCheck.reason})`);
    return NextResponse.json(
      {
        error:
          "Something went wrong submitting your request. Please refresh the page and try again.",
      },
      { status: 422 }
    );
  }

  const parsed = quoteFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid quote request", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  // Resolve the crew/van option's current label server-side rather than
  // trusting a client-submitted one — also catches an option that was
  // deleted or disabled between page load and submission.
  const crewOption = await crewOptionRepository.findByValue(parsed.data.crewSize);
  if (!crewOption || !crewOption.enabled) {
    return NextResponse.json(
      { error: "Invalid quote request", issues: [{ path: ["crewSize"], message: "Select a valid crew / van size" }] },
      { status: 422 }
    );
  }

  try {
    const settings = await getSiteSettings();
    const record = await submitQuoteRequest(
      repository,
      { ...parsed.data, crewSizeLabel: crewOption.label },
      settings.quoteReferencePrefix
    );

    await notifyQuoteRequest(mailer, settings.name, settings.email, record);

    return NextResponse.json({ reference: record.reference }, { status: 201 });
  } catch (error) {
    console.error("Failed to submit quote request", error);
    return NextResponse.json(
      { error: "Something went wrong submitting your quote. Please try again." },
      { status: 500 }
    );
  }
}
