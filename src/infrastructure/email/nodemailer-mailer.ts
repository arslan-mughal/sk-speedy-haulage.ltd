import nodemailer from "nodemailer";
import type { Mailer, SendEmailArgs } from "@/application/ports/mailer";

let transporter: ReturnType<typeof nodemailer.createTransport> | null = null;

function getTransporter() {
  if (transporter) return transporter;

  const port = Number(process.env.SMTP_PORT ?? 587);
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465, // 465 = implicit TLS, 587 = STARTTLS (Namecheap supports both)
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });
  return transporter;
}

export class NodemailerMailer implements Mailer {
  async send({ to, subject, html, attachments }: SendEmailArgs): Promise<void> {
    await getTransporter().sendMail({
      from: `"${process.env.SMTP_FROM_NAME ?? "SK Speedy Removals"}" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
      attachments,
    });
  }
}
