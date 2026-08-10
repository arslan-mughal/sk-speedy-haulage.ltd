import type { FieldConfigRecord, FieldConfigInput, QuoteStep } from "@/domain/entities/field-config";

export interface FieldConfigRepository {
  /** All configured fields across every step, ordered by step then sortOrder. */
  listAll(): Promise<FieldConfigRecord[]>;
  /** All configured fields for one step, ordered by sortOrder. */
  listForStep(step: QuoteStep): Promise<FieldConfigRecord[]>;
  /** Every field, keyed by fieldKey — the shape the public quote form consumes. */
  listAsMap(): Promise<Record<string, FieldConfigRecord>>;
  update(fieldKey: string, input: FieldConfigInput): Promise<FieldConfigRecord>;
  /** Persists a new top-to-bottom order (within one step) after a drag-and-drop reorder. */
  reorder(step: QuoteStep, orderedFieldKeys: string[]): Promise<void>;
}
