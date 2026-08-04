export const LEGAL_PAGE_SLUGS = ["privacy-policy", "terms-conditions", "cookie-policy"] as const;

export type LegalPageSlug = (typeof LEGAL_PAGE_SLUGS)[number];

export interface LegalPage {
  slug: LegalPageSlug;
  title: string;
  /** Plain text — paragraphs separated by a blank line. See legal-page-view.tsx for rendering. */
  content: string;
  updatedAt?: Date;
}

export function isLegalPageSlug(value: string): value is LegalPageSlug {
  return (LEGAL_PAGE_SLUGS as readonly string[]).includes(value);
}
