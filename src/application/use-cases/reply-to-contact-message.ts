import type { ContactMessageRepository } from "@/application/ports/contact-message-repository";
import type { Mailer } from "@/application/ports/mailer";
import type { ContactMessageRecord } from "@/domain/entities/contact-message";
import { contactReplyEmail } from "@/infrastructure/email/templates";

export class ContactMessageNotFoundError extends Error {
  constructor() {
    super("Contact message not found");
  }
}

/**
 * Emails the sender directly from the admin panel and marks the message as
 * read, since replying is the clearest possible signal it's been handled.
 */
export async function replyToContactMessage(
  repository: ContactMessageRepository,
  mailer: Mailer,
  brandName: string,
  id: string,
  message: string
): Promise<ContactMessageRecord> {
  const record = await repository.findById(id);
  if (!record) throw new ContactMessageNotFoundError();

  const email = contactReplyEmail(brandName, record, message);
  await mailer.send({ to: record.email, subject: email.subject, html: email.html });

  if (!record.read) {
    return repository.setRead(id, true);
  }

  return record;
}
