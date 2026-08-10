import type { Mailer, EmailAttachment } from "@/application/ports/mailer";
import type { InvoiceRepository } from "@/application/ports/invoice-repository";
import type { InvoiceRecord } from "@/domain/entities/invoice";
import type { SiteSettings } from "@/domain/entities/site-settings";
import { invoiceEmail } from "@/infrastructure/email/templates";
import { generateInvoicePdf } from "@/infrastructure/pdf/generate-invoice-pdf";

export class InvoiceNotFoundError extends Error {
  constructor() {
    super("Invoice not found");
  }
}

async function buildPdfAttachment(settings: SiteSettings, invoice: InvoiceRecord): Promise<EmailAttachment[] | undefined> {
  try {
    const buffer = await generateInvoicePdf(settings, invoice);
    return [{ filename: `${invoice.invoiceNumber}.pdf`, content: buffer, contentType: "application/pdf" }];
  } catch (err) {
    // Degrade gracefully — a PDF rendering issue should never stop the email itself.
    console.error("Failed to generate invoice PDF for email attachment", err);
    return undefined;
  }
}

/** Emails the invoice (with PDF attached) to the customer, then marks it SENT. */
export async function sendInvoiceEmail(
  repository: InvoiceRepository,
  mailer: Mailer,
  settings: SiteSettings,
  invoiceId: string
): Promise<InvoiceRecord> {
  const invoice = await repository.findById(invoiceId);
  if (!invoice) throw new InvoiceNotFoundError();

  const attachments = await buildPdfAttachment(settings, invoice);
  await mailer.send({ to: invoice.customerEmail, ...invoiceEmail(settings.name, invoice), attachments });

  return repository.markSent(invoiceId);
}
