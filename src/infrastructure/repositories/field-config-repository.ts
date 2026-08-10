import { prisma } from "@/infrastructure/db/prisma";
import type { FieldConfigRepository } from "@/application/ports/field-config-repository";
import type { FieldConfigRecord, FieldConfigInput, QuoteStep } from "@/domain/entities/field-config";
import type { FieldConfig as PrismaFieldConfig } from "@prisma/client";

function toRecord(row: PrismaFieldConfig): FieldConfigRecord {
  return {
    id: row.id,
    step: row.step as QuoteStep,
    fieldKey: row.fieldKey,
    label: row.label,
    required: row.required,
    enabled: row.enabled,
    sortOrder: row.sortOrder,
    updatedAt: row.updatedAt.toISOString(),
  };
}

export class PrismaFieldConfigRepository implements FieldConfigRepository {
  async listAll(): Promise<FieldConfigRecord[]> {
    const rows = await prisma.fieldConfig.findMany({ orderBy: [{ step: "asc" }, { sortOrder: "asc" }] });
    return rows.map(toRecord);
  }

  async listForStep(step: QuoteStep): Promise<FieldConfigRecord[]> {
    const rows = await prisma.fieldConfig.findMany({
      where: { step },
      orderBy: { sortOrder: "asc" },
    });
    return rows.map(toRecord);
  }

  async listAsMap(): Promise<Record<string, FieldConfigRecord>> {
    const rows = await prisma.fieldConfig.findMany();
    const map: Record<string, FieldConfigRecord> = {};
    for (const row of rows) {
      const record = toRecord(row);
      map[record.fieldKey] = record;
    }
    return map;
  }

  async update(fieldKey: string, input: FieldConfigInput): Promise<FieldConfigRecord> {
    const row = await prisma.fieldConfig.update({
      where: { fieldKey },
      data: { label: input.label, required: input.required, enabled: input.enabled },
    });
    return toRecord(row);
  }

  async reorder(step: QuoteStep, orderedFieldKeys: string[]): Promise<void> {
    await prisma.$transaction(
      orderedFieldKeys.map((fieldKey, index) =>
        prisma.fieldConfig.update({ where: { fieldKey, step }, data: { sortOrder: index } })
      )
    );
  }
}

export const fieldConfigRepository = new PrismaFieldConfigRepository();
