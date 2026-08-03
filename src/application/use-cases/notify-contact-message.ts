import type { Mailer } from "@/application/ports/mailer";
import type { ContactMessageRecord } from "@/domain/entities/contact-message";
import {
  contactConfirmationEmail,
  contactNotificationEmail,
} from "@/infrastructure/email/templates";

export async function notifyContactMessage(
  mailer: Mailer,
  brandName: string,
  adminEmail: string,
  message: ContactMessageRecord
): Promise<void> {
  const confirmation = contactConfirmationEmail(brandName, message);
  const notification = contactNotificationEmail(brandName, message);

  await Promise.all([
    mailer.send({ to: message.email, ...confirmation }).catch((err) => {
      console.error("Failed to send contact confirmation email", err);
    }),
    mailer.send({ to: adminEmail, ...notification }).catch((err) => {
      console.error("Failed to send contact notification email", err);
    }),
  ]);
}
