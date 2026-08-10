import type { WhatsAppSender } from "@/application/ports/whatsapp-sender";

/**
 * Sends WhatsApp messages via Twilio's WhatsApp Business API using plain
 * fetch (no twilio SDK dependency — this is the one REST call this project
 * needs). Requires three environment variables:
 *
 *   TWILIO_ACCOUNT_SID       - from the Twilio console
 *   TWILIO_AUTH_TOKEN        - from the Twilio console
 *   TWILIO_WHATSAPP_FROM     - a Twilio WhatsApp-enabled sender, in the
 *                              form "whatsapp:+14155238886" — this is NOT
 *                              the same number as settings.whatsappNumber
 *                              (that's the number customers message the
 *                              business on; this is Twilio's approved
 *                              sending number). Twilio's sandbox number
 *                              works for testing before you have your own
 *                              approved WhatsApp Business sender.
 *
 * If these aren't set, isConfigured() returns false and the caller (see
 * request-review-for-job.ts) skips WhatsApp entirely and relies on email,
 * which always works — a missing Twilio setup should never be a hard error.
 */
export class TwilioWhatsAppSender implements WhatsAppSender {
  private get accountSid(): string | undefined {
    return process.env.TWILIO_ACCOUNT_SID;
  }
  private get authToken(): string | undefined {
    return process.env.TWILIO_AUTH_TOKEN;
  }
  private get from(): string | undefined {
    return process.env.TWILIO_WHATSAPP_FROM;
  }

  isConfigured(): boolean {
    return Boolean(this.accountSid && this.authToken && this.from);
  }

  async send({ to, body }: { to: string; body: string }): Promise<void> {
    if (!this.isConfigured()) {
      throw new Error("WhatsApp sending is not configured (missing TWILIO_* environment variables)");
    }

    const url = `https://api.twilio.com/2010-04-01/Accounts/${this.accountSid}/Messages.json`;
    const params = new URLSearchParams({
      From: this.from!,
      To: `whatsapp:${to}`,
      Body: body,
    });

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${Buffer.from(`${this.accountSid}:${this.authToken}`).toString("base64")}`,
      },
      body: params.toString(),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error(`Twilio WhatsApp send failed (${response.status}): ${detail.slice(0, 300)}`);
    }
  }
}

/** Converts a UK phone number in any common format to E.164 (+44...) for WhatsApp. */
export function toE164UK(phone: string): string {
  const trimmed = phone.trim().replace(/[\s()-]/g, "");
  if (trimmed.startsWith("+")) return trimmed;
  if (trimmed.startsWith("0")) return `+44${trimmed.slice(1)}`;
  if (trimmed.startsWith("44")) return `+${trimmed}`;
  return trimmed;
}
