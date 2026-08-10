import { NextResponse } from "next/server";
import { PrismaJobSheetRepository } from "@/infrastructure/repositories/prisma-job-sheet-repository";
import { PrismaReviewRepository } from "@/infrastructure/repositories/prisma-review-repository";
import { jobStatusUpdateSchema } from "@/application/dto/job-sheet-schema";
import { requestReviewForJob } from "@/application/use-cases/request-review-for-job";
import { NodemailerMailer } from "@/infrastructure/email/nodemailer-mailer";
import { TwilioWhatsAppSender } from "@/infrastructure/whatsapp/twilio-whatsapp-sender";
import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const repository = new PrismaJobSheetRepository();
const reviewRepository = new PrismaReviewRepository();
const mailer = new NodemailerMailer();
const whatsappSender = new TwilioWhatsAppSender();

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = jobStatusUpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid status" }, { status: 422 });

  const record = await repository.updateStatus(id, parsed.data.status);

  // Fire the review request the moment a job is completed. Awaited (not
  // fire-and-forget) since serverless functions can be frozen the instant
  // a response is sent — but wrapped so a review-request failure never
  // fails the status update the office actually asked for.
  if (parsed.data.status === "COMPLETED") {
    try {
      const settings = await getSiteSettings();
      await requestReviewForJob(reviewRepository, mailer, whatsappSender, settings.name, id);
    } catch (err) {
      console.error("Failed to request a review for completed job", id, err);
    }
  }

  return NextResponse.json(record);
}
