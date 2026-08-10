import type { SiteSettings } from "@/domain/entities/site-settings";

/**
 * Structural, code-level site config — deployment URL and nav structure.
 * These aren't content an admin edits day-to-day, so they stay in code
 * rather than the database. For editable business details (name, phone,
 * address, hours, etc.) see DEFAULT_SITE_SETTINGS below and
 * src/infrastructure/repositories/settings-repository.ts.
 */
export const siteConfig = {
  url: "https://www.skspeedyremovels.co.uk",
  nav: [
    { label: "Home", href: "/" },
    { label: "Services", href: "/services" },
    { label: "Areas", href: "/areas" },
    { label: "Contact", href: "/contact" },
  ],
} as const;

/**
 * Seeded into the database on first read (see getSiteSettings in
 * settings-repository.ts) and editable from /admin/settings from then on.
 * This is only the fallback used to create that first row — if your live
 * settings already show different values, they came from /admin/settings
 * and take precedence over everything here.
 */
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  name: "SK Speedy",
  fullName: "SK Speedy Removals & Haulage",
  tagline: "Every move, mapped and handled with care.",
  description:
    "UK-wide removals and haulage for homes and offices. Send us your move details and we'll get back to you with a quote.",
  phone: "0800 123 4567",
  email: "hello@skspeedyremovels.co.uk",
  whatsappNumber: undefined,
  addressLine1: "Unit 4, Riverside Trade Park",
  addressLocality: "Birmingham",
  addressPostcode: "B6 5RQ",
  hours: [
    { days: "Monday – Friday", time: "07:00 – 19:00" },
    { days: "Saturday", time: "08:00 – 16:00" },
    { days: "Sunday", time: "Closed — quotes still answered by email" },
  ],
  facebookUrl: "https://facebook.com/skspeedyremovels",
  instagramUrl: "https://instagram.com/skspeedyremovels",
  quoteReferencePrefix: "SKSR",
};
