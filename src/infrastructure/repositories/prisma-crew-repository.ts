import { prisma } from "@/infrastructure/db/prisma";
import type { CrewRepository } from "@/application/ports/crew-repository";
import type { CrewInput, CrewRecord } from "@/domain/entities/crew";
import type { Crew as PrismaCrew } from "@prisma/client";

function toRecord(row: PrismaCrew): CrewRecord {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email ?? undefined,
    title: row.title,
    active: row.active,
    notes: row.notes ?? undefined,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export class PrismaCrewRepository implements CrewRepository {
  async list(): Promise<CrewRecord[]> {
    const rows = await prisma.crew.findMany({ orderBy: [{ active: "desc" }, { name: "asc" }] });
    return rows.map(toRecord);
  }

  async findById(id: string): Promise<CrewRecord | null> {
    const row = await prisma.crew.findUnique({ where: { id } });
    return row ? toRecord(row) : null;
  }

  async create(input: CrewInput): Promise<CrewRecord> {
    const row = await prisma.crew.create({
      data: {
        name: input.name,
        phone: input.phone,
        email: input.email || undefined,
        title: input.title,
        active: input.active,
        notes: input.notes,
      },
    });
    return toRecord(row);
  }

  async update(id: string, input: Partial<CrewInput>): Promise<CrewRecord> {
    const row = await prisma.crew.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.phone !== undefined ? { phone: input.phone } : {}),
        ...(input.email !== undefined ? { email: input.email || null } : {}),
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.active !== undefined ? { active: input.active } : {}),
        ...(input.notes !== undefined ? { notes: input.notes } : {}),
      },
    });
    return toRecord(row);
  }

  async delete(id: string): Promise<void> {
    await prisma.crew.delete({ where: { id } });
  }
}
