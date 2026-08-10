import type { VehicleInput, VehicleRecord } from "@/domain/entities/vehicle";

export interface VehicleRepository {
  list(): Promise<VehicleRecord[]>;
  findById(id: string): Promise<VehicleRecord | null>;
  create(input: VehicleInput): Promise<VehicleRecord>;
  update(id: string, input: Partial<VehicleInput>): Promise<VehicleRecord>;
  delete(id: string): Promise<void>;
}
