import type { QuoteRepository } from "@/application/ports/quote-repository";
import type { Mailer } from "@/application/ports/mailer";
import type { QuoteRequestRecord } from "@/domain/entities/quote-request";
import { quoteReplyEmail } from "@/infrastructure/email/templates";

export class QuoteNotFoundError extends Error {
  constructor() {
    super("Quote request not found");
  }
}

/**
 * Emails the customer directly from the admin panel and, if this is the
 * first contact (status is still NEW), automatically advances the lead to
 * CONTACTED. Later statuses (QUOTED, BOOKED, etc.) are left untouched by a
 * reply — the team drives those manually via the status control.
 */
export async function replyToQuoteRequest(
  repository: QuoteRepository,
  mailer: Mailer,
  brandName: string,
  id: string,
  message: string
): Promise<QuoteRequestRecord> {
  const record = await repository.findById(id);
  if (!record) throw new QuoteNotFoundError();

  const email = quoteReplyEmail(brandName, record, message);
  // Email is admin-configurable as optional (see /admin/quote-fields) — an
  // admin can still leave a note against the lead, but there's no address
  // to send a reply to.
  if (!record.email) {
    throw new Error("This lead has no email address on file — there's nowhere to send a reply.");
  }
  await mailer.send({ to: record.email, subject: email.subject, html: email.html });

  if (record.status === "NEW") {
    return repository.updateStatus(id, "CONTACTED");
  }

  return record;
}
