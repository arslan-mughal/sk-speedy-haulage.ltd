import { NextResponse } from "next/server";
import { z } from "zod";
import { PrismaContactMessageRepository } from "@/infrastructure/repositories/contact-message-repository";
import { NodemailerMailer } from "@/infrastructure/email/nodemailer-mailer";
import { notifyContactMessage } from "@/application/use-cases/notify-contact-message";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";

const repository = new PrismaContactMessageRepository();
const mailer = new NodemailerMailer();

const contactSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().max(20).optional(),
  message: z.string().min(10, "Tell us a little more about your move").max(2000),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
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
