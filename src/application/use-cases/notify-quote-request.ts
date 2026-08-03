import type { Mailer, EmailAttachment } from "@/application/ports/mailer";
import type { QuoteRequestRecord } from "@/domain/entities/quote-request";
import {
  quoteConfirmationEmail,
  quoteNotificationEmail,
} from "@/infrastructure/email/templates";
import { generateQuotePdf } from "@/infrastructure/pdf/generate-quote-pdf";

async function buildPdfAttachment(
  brandName: string,
  record: QuoteRequestRecord
): Promise<EmailAttachment[] | undefined> {
  try {
    const buffer = await generateQuotePdf(brandName, record);
    return [
      { filename: `${record.reference}.pdf`, content: buffer, contentType: "application/pdf" },
    ];
  } catch (err) {
    // Degrade gracefully — a PDF rendering issue should never stop the
    // confirmation/notification emails from going out.
    console.error("Failed to generate quote PDF for email attachment", err);
    return undefined;
  }
}

export async function notifyQuoteRequest(
  mailer: Mailer,
  brandName: string,
  adminEmail: string,
  record: QuoteRequestRecord
): Promise<void> {
  const attachments = await buildPdfAttachment(brandName, record);
  const confirmation = quoteConfirmationEmail(brandName, record);
  const notification = quoteNotificationEmail(brandName, record);

  await Promise.all([
    mailer.send({ to: record.email, ...confirmation, attachments }).catch((err) => {
      console.error("Failed to send quote confirmation email", err);
    }),
    mailer.send({ to: adminEmail, ...notification, attachments }).catch((err) => {
      console.error("Failed to send quote notification email", err);
    }),
  ]);
}
