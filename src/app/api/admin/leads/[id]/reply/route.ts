import { NextResponse } from "next/server";
import { z } from "zod";
import { replyToQuoteRequest, QuoteNotFoundError } from "@/application/use-cases/reply-to-quote-request";
import { PrismaQuoteRepository } from "@/infrastructure/repositories/prisma-quote-repository";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";
import { NodemailerMailer } from "@/infrastructure/email/nodemailer-mailer";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const repository = new PrismaQuoteRepository();
const mailer = new NodemailerMailer();

const bodySchema = z.object({
  message: z.string().trim().min(1, "Reply message is required").max(5000),
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid reply" }, { status: 422 });
  }

  try {
    const settings = await getSiteSettings();
    const updated = await replyToQuoteRequest(
      repository,
      mailer,
      settings.name,
      id,
      parsed.data.message
    );
    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof QuoteNotFoundError) {
      return NextResponse.json({ error: "Quote request not found" }, { status: 404 });
    }
    console.error("Failed to send quote reply", error);
    return NextResponse.json({ error: "Failed to send reply" }, { status: 500 });
  }
}
