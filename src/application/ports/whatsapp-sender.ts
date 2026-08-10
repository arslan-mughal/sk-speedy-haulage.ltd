/**
 * Outbound WhatsApp messaging. Unlike email, there's no way to "just send"
 * a WhatsApp message from a server — it requires a WhatsApp Business
 * Platform provider (Twilio, MessageBird, Meta Cloud API directly) with an
 * approved sender and, for anything beyond a 24-hour customer-initiated
 * window, an approved message template. See
 * src/infrastructure/whatsapp/twilio-whatsapp-sender.ts for the concrete
 * implementation and TWILIO_WHATSAPP_README section for setup.
 */
export interface WhatsAppSender {
  /** True if this channel has everything it needs (credentials, sender) to attempt a send. */
  isConfigured(): boolean;

  /**
   * Sends a plain-text WhatsApp message. Returns normally on success;
   * throws on failure (caller is expected to catch — a WhatsApp failure
   * should never block the email send, which is the reliable channel).
   */
  send(args: { to: string; body: string }): Promise<void>;
}
