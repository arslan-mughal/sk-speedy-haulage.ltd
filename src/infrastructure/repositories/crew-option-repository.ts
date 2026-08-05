import { prisma } from "@/infrastructure/db/prisma";
import type { CrewOptionRepository } from "@/application/ports/crew-option-repository";
import type { CrewOptionRecord, CrewOptionInput } from "@/domain/entities/crew-option";
import type { CrewOption as PrismaCrewOption } from "@prisma/client";

function toRecord(row: PrismaCrewOption): CrewOptionRecord {
  return {
    id: row.id,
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

export class PrismaCrewOptionRepository implements CrewOptionRepository {
  async listAll(): Promise<CrewOptionRecord[]> {
    const rows = await prisma.crewOption.findMany({ orderBy: { sortOrder: "asc" } });
    return rows.map(toRecord);
  }

  async listEnabled(): Promise<CrewOptionRecord[]> {
    const rows = await prisma.crewOption.findMany({
      where: { enabled: true },
      orderBy: { sortOrder: "asc" },
    });
    return rows.map(toRecord);
  }

  async create(input: CrewOptionInput): Promise<CrewOptionRecord> {
    const baseSlug = slugify(input.label);
    let value = baseSlug;
    let suffix = 1;
    // Slugs are unique — if the label collides with an existing option,
    // fall back to an incrementing suffix rather than erroring the admin.
    while (await prisma.crewOption.findUnique({ where: { value } })) {
      suffix += 1;
      value = `${baseSlug}-${suffix}`;
    }

    const maxSort = await prisma.crewOption.aggregate({ _max: { sortOrder: true } });
    const nextSort = (maxSort._max.sortOrder ?? -1) + 1;

    const row = await prisma.crewOption.create({
      data: {
        value,
        label: input.label,
        description: input.description || undefined,
        enabled: input.enabled,
        sortOrder: nextSort,
      },
    });
    return toRecord(row);
  }

  async update(id: string, input: CrewOptionInput): Promise<CrewOptionRecord> {
    const row = await prisma.crewOption.update({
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
    await prisma.crewOption.delete({ where: { id } });
  }

  async reorder(orderedIds: string[]): Promise<void> {
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.crewOption.update({ where: { id }, data: { sortOrder: index } })
      )
    );
  }

  async findByValue(value: string): Promise<CrewOptionRecord | null> {
    const row = await prisma.crewOption.findUnique({ where: { value } });
    return row ? toRecord(row) : null;
  }
}

export const crewOptionRepository = new PrismaCrewOptionRepository();
