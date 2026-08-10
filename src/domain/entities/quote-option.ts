/**
 * Admin-managed choice lists shown in the quote wizard — crew/van size,
 * office size, packing type, bedroom counts, and property type labels.
 * One generic model (QuoteOption, keyed by `group`) backs all of them; see
 * src/application/ports/quote-option-repository.ts for the CRUD surface
 * and /admin/quote-options for the shared admin UI.
 */

export const QUOTE_OPTION_GROUPS = [
  "crew-size",
  "property-type",
  "office-size",
  "packing-type",
  "bedrooms",

  // Room-by-room inventory checklist items shown on the Inventory step —
  // one group per room/section, tailored to property type, same generic
  // QuoteOption model as everything else above. See
  // INVENTORY_OPTION_GROUPS below for the grouping used to hydrate the
  // quote form, and /admin/inventory-items for the admin UI.
  "inventory-house-living",
  "inventory-house-kitchen",
  "inventory-house-bedroom",
  "inventory-house-garage",
  "inventory-house-garden",
  "inventory-flat-main",
  "inventory-flat-kitchen",
  "inventory-flat-bedroom",
  "inventory-flat-balcony",
  "inventory-office-furniture",
  "inventory-office-it",
  "inventory-office-meeting",
] as const;
export type QuoteOptionGroup = (typeof QUOTE_OPTION_GROUPS)[number];

/**
 * The 5 "classic" choice-list groups — everything QUOTE_OPTION_GROUPS held
 * before the inventory checklist groups were added. This is what
 * /admin/quote-options actually renders tabs for (see quote-options-tabs.tsx),
 * so its page.tsx fetches exactly these 5 rather than every group — fetching
 * all of QUOTE_OPTION_GROUPS there would run 12 unused inventory-item
 * queries on every page load for tabs that page doesn't show.
 */
export const STANDARD_OPTION_GROUPS = [
  "crew-size",
  "property-type",
  "office-size",
  "packing-type",
  "bedrooms",
] as const satisfies readonly QuoteOptionGroup[];

/** The 12 inventory-item groups, in the order the admin UI and quote form use. */
export const INVENTORY_OPTION_GROUPS = [
  "inventory-house-living",
  "inventory-house-kitchen",
  "inventory-house-bedroom",
  "inventory-house-garage",
  "inventory-house-garden",
  "inventory-flat-main",
  "inventory-flat-kitchen",
  "inventory-flat-bedroom",
  "inventory-flat-balcony",
  "inventory-office-furniture",
  "inventory-office-it",
  "inventory-office-meeting",
] as const satisfies readonly QuoteOptionGroup[];

export interface QuoteOptionRecord {
  id: string;
  group: QuoteOptionGroup;
  value: string;
  label: string;
  description?: string;
  sortOrder: number;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface QuoteOptionInput {
  label: string;
  description?: string;
  enabled: boolean;
}
