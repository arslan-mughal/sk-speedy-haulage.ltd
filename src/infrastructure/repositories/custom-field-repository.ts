import { prisma } from "@/infrastructure/db/prisma";
import type { CustomFieldRepository } from "@/application/ports/custom-field-repository";
import type { CustomFieldRecord, CustomFieldInput, CustomFieldType } from "@/domain/entities/custom-field";
import { QUOTE_STEPS, type QuoteStep } from "@/domain/entities/field-config";
import { Prisma, type CustomField as PrismaCustomField } from "@prisma/client";

function toRecord(row: PrismaCustomField): CustomFieldRecord {
  return {
    id: row.id,
    step: row.step as QuoteStep,
    key: row.key,
    label: row.label,
    type: row.type as CustomFieldType,
    options: Array.isArray(row.options) ? (row.options as string[]) : undefined,
    required: row.required,
    enabled: row.enabled,
    sortOrder: row.sortOrder,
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
      .replace(/(^-|-$)/g, "") || "field"
  );
}

export class PrismaCustomFieldRepository implements CustomFieldRepository {
  async listAll(): Promise<CustomFieldRecord[]> {
    const rows = await prisma.customField.findMany({ orderBy: [{ step: "asc" }, { sortOrder: "asc" }] });
    return rows.map(toRecord);
  }

  async listByStep(step: QuoteStep): Promise<CustomFieldRecord[]> {
    const rows = await prisma.customField.findMany({ where: { step }, orderBy: { sortOrder: "asc" } });
    return rows.map(toRecord);
  }

  async listEnabledByStep(step: QuoteStep): Promise<CustomFieldRecord[]> {
    const rows = await prisma.customField.findMany({
      where: { step, enabled: true },
      orderBy: { sortOrder: "asc" },
    });
    return rows.map(toRecord);
  }

  async listEnabledByStepAll(): Promise<Record<QuoteStep, CustomFieldRecord[]>> {
    const rows = await prisma.customField.findMany({
      where: { enabled: true },
      orderBy: { sortOrder: "asc" },
    });
    const result = Object.fromEntries(QUOTE_STEPS.map((s) => [s, [] as CustomFieldRecord[]])) as Record<
      QuoteStep,
      CustomFieldRecord[]
    >;
    for (const row of rows) {
      const record = toRecord(row);
      result[record.step].push(record);
    }
    return result;
  }

  async create(step: QuoteStep, input: CustomFieldInput): Promise<CustomFieldRecord> {
    const baseSlug = slugify(input.label);
    let key = baseSlug;
    let suffix = 1;
    // Keys are unique across every step (they're the flat key of one JSON
    // blob per quote request) — fall back to an incrementing suffix on
    // collision rather than erroring the admin.
    while (await prisma.customField.findUnique({ where: { key } })) {
      suffix += 1;
      key = `${baseSlug}-${suffix}`;
    }

    const maxSort = await prisma.customField.aggregate({
      where: { step },
      _max: { sortOrder: true },
    });
    const nextSort = (maxSort._max.sortOrder ?? -1) + 1;

    const row = await prisma.customField.create({
      data: {
        step,
        key,
        label: input.label,
        type: input.type,
        options: input.type === "select" ? input.options ?? [] : undefined,
        required: input.required,
        enabled: input.enabled,
        sortOrder: nextSort,
      },
    });
    return toRecord(row);
  }

  async update(id: string, input: CustomFieldInput): Promise<CustomFieldRecord> {
    const row = await prisma.customField.update({
      where: { id },
      data: {
        label: input.label,
        type: input.type,
        options: input.type === "select" ? input.options ?? [] : Prisma.DbNull,
        required: input.required,
        enabled: input.enabled,
      },
    });
    return toRecord(row);
  }

  async delete(id: string): Promise<void> {
    await prisma.customField.delete({ where: { id } });
  }

  async reorder(step: QuoteStep, orderedIds: string[]): Promise<void> {
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.customField.update({ where: { id, step }, data: { sortOrder: index } })
      )
    );
  }

  async findById(id: string): Promise<CustomFieldRecord | null> {
    const row = await prisma.customField.findUnique({ where: { id } });
    return row ? toRecord(row) : null;
  }
}

export const customFieldRepository = new PrismaCustomFieldRepository();
