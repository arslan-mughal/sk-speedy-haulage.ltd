import type { CrewInput, CrewRecord } from "@/domain/entities/crew";

export interface CrewRepository {
  list(): Promise<CrewRecord[]>;
  findById(id: string): Promise<CrewRecord | null>;
  create(input: CrewInput): Promise<CrewRecord>;
  update(id: string, input: Partial<CrewInput>): Promise<CrewRecord>;
  delete(id: string): Promise<void>;
}
