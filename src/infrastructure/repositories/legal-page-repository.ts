import { cache } from "react";
import { prisma } from "@/infrastructure/db/prisma";
import type { LegalPageRepository } from "@/application/ports/legal-page-repository";
import type { LegalPage, LegalPageSlug } from "@/domain/entities/legal-page";
import { LEGAL_PAGE_SLUGS } from "@/domain/entities/legal-page";
import { DEFAULT_LEGAL_PAGES } from "@/lib/content/legal-pages-data";
import { Prisma } from "@prisma/client";
import type { LegalPage as PrismaLegalPage } from "@prisma/client";

function toDomain(row: PrismaLegalPage): LegalPage {
  return {
    slug: row.id as LegalPageSlug,
    title: row.title,
    content: row.content,
    updatedAt: row.updatedAt,
  };
}

function defaultFor(slug: LegalPageSlug) {
  const fallback = DEFAULT_LEGAL_PAGES.find((page) => page.slug === slug);
  // Every slug in LEGAL_PAGE_SLUGS has a matching default — this is just to
  // satisfy the type checker without a non-null assertion.
  if (!fallback) throw new Error(`No default content configured for legal page "${slug}"`);
  return fallback;
}

export class PrismaLegalPageRepository implements LegalPageRepository {
  async getAll(): Promise<LegalPage[]> {
    const existing = await prisma.legalPage.findMany();
    const bySlug = new Map(existing.map((row) => [row.id, row]));

    const missing = LEGAL_PAGE_SLUGS.filter((slug) => !bySlug.has(slug));
    if (missing.length === 0) {
      // Preserve LEGAL_PAGE_SLUGS order rather than whatever order the DB returned.
      return LEGAL_PAGE_SLUGS.map((slug) => toDomain(bySlug.get(slug)!));
    }

    await Promise.all(
      missing.map(async (slug) => {
        const fallback = defaultFor(slug);
        try {
          const created = await prisma.legalPage.create({
            data: { id: slug, title: fallback.title, content: fallback.content },
          });
          bySlug.set(slug, created);
        } catch (error) {
          // Concurrent request already created this row — fetch what it made.
          if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            const row = await prisma.legalPage.findUnique({ where: { id: slug } });
            if (row) bySlug.set(slug, row);
            return;
          }
          throw error;
        }
      })
    );

    return LEGAL_PAGE_SLUGS.map((slug) => toDomain(bySlug.get(slug)!));
  }

  async getBySlug(slug: LegalPageSlug): Promise<LegalPage> {
    const existing = await prisma.legalPage.findUnique({ where: { id: slug } });
    if (existing) return toDomain(existing);

    const fallback = defaultFor(slug);
    try {
      const created = await prisma.legalPage.create({
        data: { id: slug, title: fallback.title, content: fallback.content },
      });
      return toDomain(created);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        const row = await prisma.legalPage.findUnique({ where: { id: slug } });
        if (row) return toDomain(row);
      }
      throw error;
    }
  }

  async update(slug: LegalPageSlug, data: { title: string; content: string }): Promise<LegalPage> {
    const row = await prisma.legalPage.upsert({
      where: { id: slug },
      create: { id: slug, title: data.title, content: data.content },
      update: { title: data.title, content: data.content },
    });
    return toDomain(row);
  }
}

const repository = new PrismaLegalPageRepository();

/** Cached per-request (React's cache()) — see getSiteSettings() for the same pattern. */
export const getLegalPages = cache(async (): Promise<LegalPage[]> => {
  return repository.getAll();
});

export const getLegalPage = cache(async (slug: LegalPageSlug): Promise<LegalPage> => {
  return repository.getBySlug(slug);
});

export { repository as legalPageRepository };
