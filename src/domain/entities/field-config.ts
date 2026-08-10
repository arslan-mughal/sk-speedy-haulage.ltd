/**
 * Every field across the 5 quote wizard steps, and what admins can control
 * about each one. The catalog below (key, step, input type, default label)
 * is fixed in code — admins can't invent a brand-new field or change a
 * field's input type. What they CAN control per field — label, visibility,
 * required/optional, display order — lives in the FieldConfig DB row, one
 * per fieldKey, managed from /admin/quote-fields.
 *
 * Deliberately out of scope here: the room-by-room inventory checklist
 * (sofas, wardrobes, etc.) — that's a repeatable, per-room structure, not a
 * flat field list, so it's managed as its own system: see
 * INVENTORY_OPTION_GROUPS in src/domain/entities/quote-option.ts and
 * /admin/inventory-items. Also out of scope: admin-invented custom
 * fields — see src/domain/entities/custom-field.ts and the same
 * /admin/quote-fields page.
 */

export const QUOTE_STEPS = ["personal", "move-details", "collection", "delivery", "inventory"] as const;
export type QuoteStep = (typeof QUOTE_STEPS)[number];

export type FieldInputType =
  | "text"
  | "email"
  | "tel"
  | "date"
  | "number"
  | "select"
  | "toggle"
  | "textarea";

export interface FieldCatalogEntry {
  key: string;
  step: QuoteStep;
  type: FieldInputType;
  defaultLabel: string;
  /**
   * Locked fields (property type, office size) are structural — an entire
   * sub-form or admin-managed option list depends on them being present.
   * Admins can relabel and reorder them, but not hide them or toggle
   * required/optional — the admin UI omits those two controls for them.
   */
  locked?: boolean;
}

// Order here is the fallback/seed sortOrder within each step.
export const FIELD_CATALOG: FieldCatalogEntry[] = [
  // --- personal -----------------------------------------------------------
  { key: "fullName", step: "personal", type: "text", defaultLabel: "Full name" },
  { key: "email", step: "personal", type: "email", defaultLabel: "Email address" },
  { key: "phone", step: "personal", type: "tel", defaultLabel: "Phone number" },

  // --- move-details ---------------------------------------------------------
  { key: "moveDate", step: "move-details", type: "date", defaultLabel: "Moving date" },
  { key: "propertyType", step: "move-details", type: "select", defaultLabel: "Property type", locked: true },
  { key: "crewSize", step: "move-details", type: "select", defaultLabel: "Crew / van size" },
  { key: "house.bedrooms", step: "move-details", type: "select", defaultLabel: "Number of bedrooms" },
  { key: "house.floors", step: "move-details", type: "select", defaultLabel: "Number of floors" },
  { key: "house.hasGarage", step: "move-details", type: "toggle", defaultLabel: "Garage to clear?" },
  { key: "house.hasGarden", step: "move-details", type: "toggle", defaultLabel: "Garden / outdoor items?" },
  { key: "flat.bedrooms", step: "move-details", type: "select", defaultLabel: "Number of bedrooms" },
  { key: "flat.hasBalcony", step: "move-details", type: "toggle", defaultLabel: "Balcony or storage unit?" },
  { key: "office.size", step: "move-details", type: "select", defaultLabel: "Office size", locked: true },
  { key: "office.deskCount", step: "move-details", type: "number", defaultLabel: "Number of desks / workstations" },
  { key: "office.hasItEquipment", step: "move-details", type: "toggle", defaultLabel: "IT equipment or server room?" },
  { key: "office.hasMeetingRoom", step: "move-details", type: "toggle", defaultLabel: "Meeting room furniture?" },

  // --- collection (pickup address) ----------------------------------------
  { key: "pickup.address", step: "collection", type: "text", defaultLabel: "Street address" },
  { key: "pickup.postcode", step: "collection", type: "text", defaultLabel: "Postcode" },
  { key: "pickup.floor", step: "collection", type: "select", defaultLabel: "Floor" },
  { key: "pickup.hasLift", step: "collection", type: "toggle", defaultLabel: "Lift / elevator available?" },
  { key: "pickup.parkingAvailable", step: "collection", type: "toggle", defaultLabel: "Parking available near property?" },
  { key: "pickup.parkingDistanceMeters", step: "collection", type: "number", defaultLabel: "Distance from parking to property (meters)" },

  // --- delivery (drop-off address) ----------------------------------------
  { key: "drop.address", step: "delivery", type: "text", defaultLabel: "Street address" },
  { key: "drop.postcode", step: "delivery", type: "text", defaultLabel: "Postcode" },
  { key: "drop.floor", step: "delivery", type: "select", defaultLabel: "Floor" },
  { key: "drop.hasLift", step: "delivery", type: "toggle", defaultLabel: "Lift / elevator available?" },
  { key: "drop.parkingAvailable", step: "delivery", type: "toggle", defaultLabel: "Parking available near property?" },
  { key: "drop.parkingDistanceMeters", step: "delivery", type: "number", defaultLabel: "Distance from parking to property (meters)" },
  { key: "approxDistanceMiles", step: "delivery", type: "number", defaultLabel: "Approximate distance between addresses (miles)" },

  // --- inventory (top-level fields only — see note above) -----------------
  { key: "needsDisassembly", step: "inventory", type: "toggle", defaultLabel: "Disassembly / reassembly required?" },
  { key: "itemsForAssembly", step: "inventory", type: "textarea", defaultLabel: "Which items need disassembling / reassembling?" },
  { key: "packingService", step: "inventory", type: "toggle", defaultLabel: "Packing service required?" },
  { key: "hasFragileItems", step: "inventory", type: "toggle", defaultLabel: "Fragile or high-value items?" },
  { key: "fragileDetails", step: "inventory", type: "textarea", defaultLabel: "Describe the fragile / high-value items" },
  { key: "notes", step: "inventory", type: "textarea", defaultLabel: "Additional notes for the crew" },
];

export interface FieldConfigRecord {
  id: string;
  step: QuoteStep;
  fieldKey: string;
  label: string;
  required: boolean;
  enabled: boolean;
  sortOrder: number;
  updatedAt: string;
}

export interface FieldConfigInput {
  label: string;
  required: boolean;
  enabled: boolean;
}

/** Boolean toggles are always "answered" true/false — a required/optional distinction doesn't apply. */
export function fieldSupportsRequiredToggle(entry: Pick<FieldCatalogEntry, "type" | "locked">): boolean {
  return entry.type !== "toggle" && !entry.locked;
}
