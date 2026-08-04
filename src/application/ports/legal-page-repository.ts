import type { LegalPage, LegalPageSlug } from "@/domain/entities/legal-page";

export interface LegalPageRepository {
  /** Returns all legal pages, seeding defaults for any missing rows on first read. */
  getAll(): Promise<LegalPage[]>;
  getBySlug(slug: LegalPageSlug): Promise<LegalPage>;
  update(slug: LegalPageSlug, data: { title: string; content: string }): Promise<LegalPage>;
}
