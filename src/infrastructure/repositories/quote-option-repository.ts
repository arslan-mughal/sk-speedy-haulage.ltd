import { prisma } from "@/infrastructure/db/prisma";
import type { QuoteOptionRepository } from "@/application/ports/quote-option-repository";
import type {
  QuoteOptionRecord,
  QuoteOptionInput,
  QuoteOptionGroup,
} from "@/domain/entities/quote-option";
import { QUOTE_OPTION_GROUPS } from "@/domain/entities/quote-option";
import type { QuoteOption as PrismaQuoteOption } from "@prisma/client";

function toRecord(row: PrismaQuoteOption): QuoteOptionRecord {
  return {
    id: row.id,
    group: row.group as QuoteOptionGroup,
    value: row.value,
    label: row.label,
    description: row.description ?? undefined,
    sortOrder: row.sortOrder,
    enabled: row.enabled,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function slugify(label: string): string {
  return (
    label
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "option"
  );
}

export class PrismaQuoteOptionRepository implements QuoteOptionRepository {
  async listAll(group: QuoteOptionGroup): Promise<QuoteOptionRecord[]> {
    const rows = await prisma.quoteOption.findMany({
      where: { group },
      orderBy: { sortOrder: "asc" },
    });
    return rows.map(toRecord);
  }

  async listEnabled(group: QuoteOptionGroup): Promise<QuoteOptionRecord[]> {
    const rows = await prisma.quoteOption.findMany({
      where: { group, enabled: true },
      orderBy: { sortOrder: "asc" },
    });
    return rows.map(toRecord);
  }

  async listEnabledForGroups(
    groups: QuoteOptionGroup[]
  ): Promise<Record<QuoteOptionGroup, QuoteOptionRecord[]>> {
    const rows = await prisma.quoteOption.findMany({
      where: { group: { in: groups }, enabled: true },
      orderBy: { sortOrder: "asc" },
    });

    const result = Object.fromEntries(
      QUOTE_OPTION_GROUPS.map((g) => [g, [] as QuoteOptionRecord[]])
    ) as Record<QuoteOptionGroup, QuoteOptionRecord[]>;
    for (const row of rows) {
      const record = toRecord(row);
      result[record.group].push(record);
    }
    return result;
  }

  async create(group: QuoteOptionGroup, input: QuoteOptionInput): Promise<QuoteOptionRecord> {
    const baseSlug = slugify(input.label);
    let value = baseSlug;
    let suffix = 1;
    // Slugs are unique within a group — if the label collides with an
    // existing option, fall back to an incrementing suffix rather than
    // erroring the admin.
    while (await prisma.quoteOption.findUnique({ where: { group_value: { group, value } } })) {
      suffix += 1;
      value = `${baseSlug}-${suffix}`;
    }

    const maxSort = await prisma.quoteOption.aggregate({
      where: { group },
      _max: { sortOrder: true },
    });
    const nextSort = (maxSort._max.sortOrder ?? -1) + 1;

    const row = await prisma.quoteOption.create({
      data: {
        group,
        value,
        label: input.label,
        description: input.description || undefined,
        enabled: input.enabled,
        sortOrder: nextSort,
      },
    });
    return toRecord(row);
  }

  async update(id: string, input: QuoteOptionInput): Promise<QuoteOptionRecord> {
    const row = await prisma.quoteOption.update({
      where: { id },
      data: {
        label: input.label,
        description: input.description || null,
        enabled: input.enabled,
      },
    });
    return toRecord(row);
  }

  async delete(id: string): Promise<void> {
    await prisma.quoteOption.delete({ where: { id } });
  }

  async reorder(group: QuoteOptionGroup, orderedIds: string[]): Promise<void> {
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.quoteOption.update({ where: { id, group }, data: { sortOrder: index } })
      )
    );
  }

  async findByValue(group: QuoteOptionGroup, value: string): Promise<QuoteOptionRecord | null> {
    const row = await prisma.quoteOption.findUnique({ where: { group_value: { group, value } } });
    return row ? toRecord(row) : null;
  }

  async findById(id: string): Promise<QuoteOptionRecord | null> {
    const row = await prisma.quoteOption.findUnique({ where: { id } });
    return row ? toRecord(row) : null;
  }
}

export const quoteOptionRepository = new PrismaQuoteOptionRepository();
