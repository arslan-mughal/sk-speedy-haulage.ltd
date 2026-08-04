/**
 * Lightweight, dependency-free spam guard for public forms (contact form,
 * quote wizard). Combines two signals:
 *
 *  - Honeypot: a field that's invisible to real visitors but visible to
 *    most bots that blindly fill in every input. Any value in it means
 *    it wasn't a human.
 *  - Time-trap: real people take at least a couple of seconds to fill in
 *    a form; a submission that arrives faster than that (or with a
 *    missing/garbage timestamp) is almost always a scripted bot.
 *
 * This intentionally doesn't call out to a third-party CAPTCHA service —
 * no extra dependency, no cost, no consent-banner complications, and it
 * blocks the overwhelming majority of automated spam. If targeted abuse
 * shows up in the leads/messages inboxes despite this, layering something
 * like Cloudflare Turnstile on top is the natural next step; see the
 * "spam protection" section of the README for where to add it.
 */

export const HONEYPOT_FIELD_NAME = "companyWebsite";
export const FORM_TIMESTAMP_FIELD_NAME = "formRenderedAt";

/** Reject submissions faster than this — no human fills a form this quickly. */
const MIN_FILL_TIME_MS = 1500;
/** Reject submissions built from a page loaded this long ago (stale/replayed). */
const MAX_FORM_AGE_MS = 4 * 60 * 60 * 1000;

export type SpamGuardResult =
  | { spam: false }
  | { spam: true; reason: "honeypot" | "too-fast" | "stale" | "invalid-timestamp" };

/**
 * Checks the two anti-spam fields lifted off the raw request body before it
 * goes anywhere near the real DTO schema — these aren't business data, so
 * they never touch quoteFormSchema / contactSchema.
 */
export function checkSpamGuard(input: {
  honeypot?: unknown;
  formRenderedAt?: unknown;
}): SpamGuardResult {
  if (typeof input.honeypot === "string" && input.honeypot.trim().length > 0) {
    return { spam: true, reason: "honeypot" };
  }

  const renderedAt = Number(input.formRenderedAt);
  if (!Number.isFinite(renderedAt) || renderedAt <= 0) {
    return { spam: true, reason: "invalid-timestamp" };
  }

  const elapsedMs = Date.now() - renderedAt;
  if (elapsedMs < MIN_FILL_TIME_MS) {
    return { spam: true, reason: "too-fast" };
  }
  if (elapsedMs > MAX_FORM_AGE_MS) {
    return { spam: true, reason: "stale" };
  }

  return { spam: false };
}
