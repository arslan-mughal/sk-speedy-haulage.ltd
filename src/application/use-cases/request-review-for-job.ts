import type { Mailer } from "@/application/ports/mailer";
import type { WhatsAppSender } from "@/application/ports/whatsapp-sender";
import type { ReviewRepository } from "@/application/ports/review-repository";
import type { ReviewRequestRecord } from "@/domain/entities/review";
import { reviewRequestEmail } from "@/infrastructure/email/templates";
import { toE164UK } from "@/infrastructure/whatsapp/twilio-whatsapp-sender";
import { siteConfig } from "@/lib/site-config";

/**
 * Called right after a job sheet transitions to COMPLETED (see
 * PATCH /api/admin/job-sheets/[id]/status). Idempotent — a job can only
 * ever have one ReviewRequest (unique on jobSheetId), so calling this
 * again for an already-requested job is a safe no-op.
 *
 * Email is the reliable channel and always attempted. WhatsApp is a nice
 * extra reach channel that requires its own paid, pre-approved provider
 * setup (see TwilioWhatsAppSender) — if it's not configured, or the send
 * fails, that's logged and swallowed here, never surfaced as a failure of
 * the job-completion action itself.
 */
export async function requestReviewForJob(
  reviewRepository: ReviewRepository,
  mailer: Mailer,
  whatsappSender: WhatsAppSender,
  brandName: string,
  jobSheetId: string
): Promise<ReviewRequestRecord | null> {
  const existing = await reviewRepository.findRequestByJobSheetId(jobSheetId);
  if (existing) return existing;

  const request = await reviewRepository.createRequest(jobSheetId);
  const reviewUrl = `${siteConfig.url}/review/${request.token}`;

  let emailSentAt: Date | undefined;
  try {
    const email = reviewRequestEmail(brandName, request, reviewUrl);
    await mailer.send({ to: request.customerEmail, ...email });
    emailSentAt = new Date();
  } catch (err) {
    console.error("Failed to send review request email", err);
  }

  let whatsappSentAt: Date | undefined;
  let whatsappError: string | undefined;
  if (whatsappSender.isConfigured() && request.customerPhone) {
    try {
      await whatsappSender.send({
        to: toE164UK(request.customerPhone),
        body: `Hi ${request.customerName.split(" ")[0]}, thanks for moving with ${brandName}! We'd love your feedback — it takes under a minute: ${reviewUrl}`,
      });
      whatsappSentAt = new Date();
    } catch (err) {
      whatsappError = err instanceof Error ? err.message : "Unknown WhatsApp send error";
      console.error("Failed to send review request via WhatsApp", err);
    }
  }

  if (!emailSentAt && !whatsappSentAt) {
    await reviewRepository.markRequestFailed(request.id, whatsappError);
  } else {
    await reviewRepository.markRequestSent(request.id, { emailSentAt, whatsappSentAt, whatsappError });
  }

  return reviewRepository.findRequestByJobSheetId(jobSheetId);
}
