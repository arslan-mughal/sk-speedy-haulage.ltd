import type { CrewOptionRecord, CrewOptionInput } from "@/domain/entities/crew-option";

export interface CrewOptionRepository {
  /** All options, enabled and disabled, ordered by sortOrder — for the admin list. */
  listAll(): Promise<CrewOptionRecord[]>;
  /** Enabled options only, ordered by sortOrder — for the public quote form. */
  listEnabled(): Promise<CrewOptionRecord[]>;
  create(input: CrewOptionInput): Promise<CrewOptionRecord>;
  update(id: string, input: CrewOptionInput): Promise<CrewOptionRecord>;
  delete(id: string): Promise<void>;
  /** Persists a new top-to-bottom order after a drag-and-drop reorder. */
  reorder(orderedIds: string[]): Promise<void>;
  findByValue(value: string): Promise<CrewOptionRecord | null>;
}
