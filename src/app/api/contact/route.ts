import { NextResponse } from "next/server";
import { z } from "zod";
import { PrismaContactMessageRepository } from "@/infrastructure/repositories/contact-message-repository";
import { NodemailerMailer } from "@/infrastructure/email/nodemailer-mailer";
import { notifyContactMessage } from "@/application/use-cases/notify-contact-message";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";
import { checkSpamGuard, HONEYPOT_FIELD_NAME, FORM_TIMESTAMP_FIELD_NAME } from "@/lib/spam-protection";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/get-client-ip";

const repository = new PrismaContactMessageRepository();
const mailer = new NodemailerMailer();

const contactSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().max(20).optional(),
  message: z.string().min(10, "Tell us a little more about your move").max(2000),
});

const RATE_LIMIT = { limit: 5, windowMs: 60 * 60 * 1000 }; // 5 messages/hour/IP

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rateLimit = checkRateLimit(`contact:${ip}`, RATE_LIMIT);
  if (rateLimit.limited) {
    return NextResponse.json(
      { error: "Too many messages sent. Please try again later." },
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
      // Don't tip off the bot — respond as if the message was sent, but
      // never touch the database or send an email.
      console.warn("Contact form: honeypot triggered, discarding silently");
      return NextResponse.json({ ok: true }, { status: 201 });
    }
    console.warn(`Contact form: spam guard rejected submission (${spamCheck.reason})`);
    return NextResponse.json(
      { error: "Something went wrong sending your message. Please refresh the page and try again." },
      { status: 422 }
    );
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid message", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  try {
    const saved = await repository.save(parsed.data);

    // Awaited deliberately: on serverless platforms the function can be
    // frozen the instant a response is returned, so a fire-and-forget send
    // risks never completing. notifyContactMessage() already catches its
    // own errors, so this can't fail the request — it only adds latency.
    const settings = await getSiteSettings();
    await notifyContactMessage(mailer, settings.name, settings.email, saved);

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("Failed to save contact message", error);
    return NextResponse.json(
      { error: "Something went wrong sending your message. Please try again." },
      { status: 500 }
    );
  }
}
