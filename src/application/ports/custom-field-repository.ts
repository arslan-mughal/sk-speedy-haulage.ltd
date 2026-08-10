import type { CustomFieldRecord, CustomFieldInput } from "@/domain/entities/custom-field";
import type { QuoteStep } from "@/domain/entities/field-config";

export interface CustomFieldRepository {
  /** Every custom field across every step, enabled and disabled, ordered by step then sortOrder. */
  listAll(): Promise<CustomFieldRecord[]>;
  /** All custom fields for one step, ordered by sortOrder — for the admin list. */
  listByStep(step: QuoteStep): Promise<CustomFieldRecord[]>;
  /** Enabled custom fields for one step only, ordered by sortOrder — for the public quote form. */
  listEnabledByStep(step: QuoteStep): Promise<CustomFieldRecord[]>;
  /** Enabled custom fields across every step at once — used to hydrate the whole quote form in one query. */
  listEnabledByStepAll(): Promise<Record<QuoteStep, CustomFieldRecord[]>>;
  create(step: QuoteStep, input: CustomFieldInput): Promise<CustomFieldRecord>;
  update(id: string, input: CustomFieldInput): Promise<CustomFieldRecord>;
  delete(id: string): Promise<void>;
  /** Persists a new top-to-bottom order (within one step) after a drag-and-drop reorder. */
  reorder(step: QuoteStep, orderedIds: string[]): Promise<void>;
  findById(id: string): Promise<CustomFieldRecord | null>;
}
