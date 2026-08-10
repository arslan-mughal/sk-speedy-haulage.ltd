import type { Mailer, EmailAttachment } from "@/application/ports/mailer";
import type { QuoteRequestRecord } from "@/domain/entities/quote-request";
import type { CustomFieldRecord } from "@/domain/entities/custom-field";
import {
  quoteConfirmationEmail,
  quoteNotificationEmail,
} from "@/infrastructure/email/templates";
import { generateQuotePdf } from "@/infrastructure/pdf/generate-quote-pdf";

async function buildPdfAttachment(
  brandName: string,
  record: QuoteRequestRecord,
  customFieldsCatalog: CustomFieldRecord[]
): Promise<EmailAttachment[] | undefined> {
  try {
    const buffer = await generateQuotePdf(brandName, record, customFieldsCatalog);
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
  record: QuoteRequestRecord,
  customFieldsCatalog: CustomFieldRecord[] = []
): Promise<void> {
  const attachments = await buildPdfAttachment(brandName, record, customFieldsCatalog);
  const confirmation = quoteConfirmationEmail(brandName, record);
  const notification = quoteNotificationEmail(brandName, record);

  await Promise.all([
    // Email is admin-configurable as optional (see /admin/quote-fields) —
    // if a lead came in without one, there's simply nothing to confirm to.
    record.email
      ? mailer.send({ to: record.email, ...confirmation, attachments }).catch((err) => {
          console.error("Failed to send quote confirmation email", err);
        })
      : Promise.resolve(),
    mailer.send({ to: adminEmail, ...notification, attachments }).catch((err) => {
      console.error("Failed to send quote notification email", err);
    }),
  ]);
}
