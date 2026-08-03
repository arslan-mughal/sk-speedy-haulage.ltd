import { NextResponse } from "next/server";
import { quoteFormSchema } from "@/application/dto/quote-schema";
import { submitQuoteRequest } from "@/application/use-cases/submit-quote-request";
import { notifyQuoteRequest } from "@/application/use-cases/notify-quote-request";
import { PrismaQuoteRepository } from "@/infrastructure/repositories/prisma-quote-repository";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";
import { NodemailerMailer } from "@/infrastructure/email/nodemailer-mailer";

const repository = new PrismaQuoteRepository();
const mailer = new NodemailerMailer();

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = quoteFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid quote request", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  try {
    const settings = await getSiteSettings();
    const record = await submitQuoteRequest(repository, parsed.data, settings.quoteReferencePrefix);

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
