import type {
  QuoteOptionRecord,
  QuoteOptionInput,
  QuoteOptionGroup,
} from "@/domain/entities/quote-option";

export interface QuoteOptionRepository {
  /** All options in a group, enabled and disabled, ordered by sortOrder — for the admin list. */
  listAll(group: QuoteOptionGroup): Promise<QuoteOptionRecord[]>;
  /** Enabled options in a group only, ordered by sortOrder — for the public quote form. */
  listEnabled(group: QuoteOptionGroup): Promise<QuoteOptionRecord[]>;
  /** All groups at once, enabled only — used to hydrate the whole quote form in one query. */
  listEnabledForGroups(
    groups: QuoteOptionGroup[]
  ): Promise<Record<QuoteOptionGroup, QuoteOptionRecord[]>>;
  create(group: QuoteOptionGroup, input: QuoteOptionInput): Promise<QuoteOptionRecord>;
  update(id: string, input: QuoteOptionInput): Promise<QuoteOptionRecord>;
  delete(id: string): Promise<void>;
  /** Persists a new top-to-bottom order (within one group) after a drag-and-drop reorder. */
  reorder(group: QuoteOptionGroup, orderedIds: string[]): Promise<void>;
  findByValue(group: QuoteOptionGroup, value: string): Promise<QuoteOptionRecord | null>;
  findById(id: string): Promise<QuoteOptionRecord | null>;
}
