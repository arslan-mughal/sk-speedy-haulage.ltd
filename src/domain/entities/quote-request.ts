/**
 * Domain-level types for a quote request.
 *
 * These are intentionally decoupled from Prisma's generated enums. The
 * infrastructure layer (src/infrastructure/repositories) maps between these
 * and the persistence model. That keeps the forms testable and swappable
 * without touching the database layer.
 *
 * There is no automated pricing here by design — quotes are lead-capture
 * only. The business reviews each submission and follows up manually with
 * price, crew, and vehicle.
 *
 * The form itself is conditional: the fields that matter (and the inventory
 * checklist shown to the customer) depend on `propertyType`, and a handful
 * of sub-fields only apply when their parent toggle is on. See
 * src/application/dto/quote-schema.ts for the validation rules that enforce
 * this, and src/presentation/components/quote for the step components that
 * render it.
 */

export const PROPERTY_TYPES = ["HOUSE", "FLAT", "OFFICE"] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

// Office size and packing type are no longer fixed unions — both are
// admin-managed option lists (see src/domain/entities/quote-option.ts,
// groups "office-size" and "packing-type"), so any value the admin has
// enabled is valid. The stable `value` slug is stored on the request; the
// label is snapshotted at submission time, same pattern as crewSize.

export const QUOTE_STATUSES = [
  "NEW",
  "CONTACTED",
  "QUOTED",
  "BOOKED",
  "DECLINED",
  "COMPLETED",
] as const;
export type QuoteStatus = (typeof QUOTE_STATUSES)[number];

export interface LocationDetails {
  // Admins can mark address/postcode/floor optional from
  // /admin/quote-fields, so these are optional here too — see
  // buildQuoteFormSchema in application/dto/quote-schema.ts.
  address?: string;
  postcode?: string;
  floor?: number;
  hasLift: boolean;
  parkingAvailable: boolean;
  /** Only meaningful when parkingAvailable is true. */
  parkingDistanceMeters?: number;
}

/** A simple "how many of these" checklist, keyed by item id, valued by quantity. */
export type InventoryChecklist = Record<string, number>;

export interface HouseDetails {
  // Admin-configurable requiredness (see LocationDetails above).
  bedrooms?: number;
  floors?: number;
  hasGarage: boolean;
  hasGarden: boolean;
}

export interface FlatDetails {
  bedrooms?: number;
  hasBalcony: boolean;
}

export interface OfficeDetails {
  size: string;
  /** Snapshot of the option's label at submission time — see QuoteOption. */
  sizeLabel?: string;
  /** Admin-configurable requiredness (see LocationDetails above). */
  deskCount?: number;
  hasItEquipment: boolean;
  hasMeetingRoom: boolean;
}

export interface HouseInventory {
  living?: InventoryChecklist;
  kitchen?: InventoryChecklist;
  bedrooms?: InventoryChecklist[];
  garage?: InventoryChecklist;
  garden?: InventoryChecklist;
}

export interface FlatInventory {
  main?: InventoryChecklist;
  kitchen?: InventoryChecklist;
  bedrooms?: InventoryChecklist[];
  balcony?: InventoryChecklist;
}

export interface OfficeInventory {
  furniture?: InventoryChecklist;
  it?: InventoryChecklist;
  meeting?: InventoryChecklist;
}

export interface InventoryItems {
  house?: HouseInventory;
  flat?: FlatInventory;
  office?: OfficeInventory;
}

export interface QuoteRequestInput {
  // Admin-configurable requiredness (see LocationDetails above) — a lead
  // without these is unusual but valid if an admin deliberately relaxed them.
  fullName?: string;
  email?: string;
  phone?: string;

  moveDate?: string; // ISO date, optional
  propertyType: PropertyType;

  /** The crew/van option's stable `value` slug, e.g. "1-man-van". Optional if an admin has hidden or un-required this field. */
  crewSize?: string;
  /** Snapshot of the option's label at submission time — see QuoteOption. */
  crewSizeLabel?: string;

  // Exactly one of these is populated, matching propertyType.
  house?: HouseDetails;
  flat?: FlatDetails;
  office?: OfficeDetails;

  pickup: LocationDetails;
  drop: LocationDetails;
  /** Approximate distance between the two addresses, in miles. */
  approxDistanceMiles?: number;

  inventoryItems: InventoryItems;
  boxesEstimate?: string;

  needsDisassembly: boolean;
  itemsForAssembly?: string; // only meaningful when needsDisassembly is true

  packingService: boolean;
  packingType?: string; // only meaningful when packingService is true
  /** Snapshot of the option's label at submission time — see QuoteOption. */
  packingTypeLabel?: string;

  hasFragileItems: boolean;
  fragileDetails?: string; // only meaningful when hasFragileItems is true

  notes?: string; // free-text notes for the crew, optional

  /**
   * Answers to admin-created custom fields (see
   * src/domain/entities/custom-field.ts), keyed by CustomField.key. Empty
   * object when no custom fields exist, or none were answered.
   */
  customFields?: Record<string, string | number | boolean>;
}

export interface QuoteRequestRecord extends QuoteRequestInput {
  id: string;
  reference: string;
  status: QuoteStatus;
  createdAt: string;

  /**
   * Summary of the job sheet converted from this quote, if any — set once
   * the lead is marked BOOKED (see PATCH /api/admin/leads, which converts
   * automatically) or converted manually from /admin/job-sheets. Undefined
   * until then.
   */
  jobSheet?: { id: string; jobNumber: string; status: string };
}