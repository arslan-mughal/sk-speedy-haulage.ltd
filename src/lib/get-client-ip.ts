/**
 * Best-effort client IP for rate limiting. Trusts X-Forwarded-For (set by
 * most reverse proxies / hosting platforms) ahead of X-Real-IP, and falls
 * back to a constant when neither is present (e.g. local dev) so
 * rate-limiting still functions, just shared across all local requests.
 */
export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp;

  return "unknown";
}
