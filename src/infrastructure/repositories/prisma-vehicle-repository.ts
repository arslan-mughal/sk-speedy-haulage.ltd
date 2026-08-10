import { prisma } from "@/infrastructure/db/prisma";
import type { VehicleRepository } from "@/application/ports/vehicle-repository";
import type { VehicleInput, VehicleRecord } from "@/domain/entities/vehicle";
import type { Vehicle as PrismaVehicle } from "@prisma/client";

function toRecord(row: PrismaVehicle): VehicleRecord {
  return {
    id: row.id,
    name: row.name,
    registration: row.registration,
    type: row.type,
    capacity: row.capacity ?? undefined,
    active: row.active,
    notes: row.notes ?? undefined,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export class PrismaVehicleRepository implements VehicleRepository {
  async list(): Promise<VehicleRecord[]> {
    const rows = await prisma.vehicle.findMany({ orderBy: [{ active: "desc" }, { name: "asc" }] });
    return rows.map(toRecord);
  }

  async findById(id: string): Promise<VehicleRecord | null> {
    const row = await prisma.vehicle.findUnique({ where: { id } });
    return row ? toRecord(row) : null;
  }

  async create(input: VehicleInput): Promise<VehicleRecord> {
    const row = await prisma.vehicle.create({
      data: {
        name: input.name,
        registration: input.registration.toUpperCase(),
        type: input.type,
        capacity: input.capacity,
        active: input.active,
        notes: input.notes,
      },
    });
    return toRecord(row);
  }

  async update(id: string, input: Partial<VehicleInput>): Promise<VehicleRecord> {
    const row = await prisma.vehicle.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.registration !== undefined ? { registration: input.registration.toUpperCase() } : {}),
        ...(input.type !== undefined ? { type: input.type } : {}),
        ...(input.capacity !== undefined ? { capacity: input.capacity } : {}),
        ...(input.active !== undefined ? { active: input.active } : {}),
        ...(input.notes !== undefined ? { notes: input.notes } : {}),
      },
    });
    return toRecord(row);
  }

  async delete(id: string): Promise<void> {
    await prisma.vehicle.delete({ where: { id } });
  }
}
