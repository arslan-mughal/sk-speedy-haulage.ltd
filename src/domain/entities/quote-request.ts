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

export const OFFICE_SIZES = ["SMALL", "MEDIUM", "LARGE"] as const;
export type OfficeSize = (typeof OFFICE_SIZES)[number];

export const PACKING_TYPES = ["FULL", "PARTIAL", "MATERIALS_ONLY"] as const;
export type PackingType = (typeof PACKING_TYPES)[number];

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
  address: string;
  postcode: string;
  floor: number;
  hasLift: boolean;
  parkingAvailable: boolean;
  /** Only meaningful when parkingAvailable is true. */
  parkingDistanceMeters?: number;
}

/** A simple "how many of these" checklist, keyed by item id, valued by quantity. */
export type InventoryChecklist = Record<string, number>;

export interface HouseDetails {
  bedrooms: number;
  floors: number;
  hasGarage: boolean;
  hasGarden: boolean;
}

export interface FlatDetails {
  bedrooms: number;
  hasBalcony: boolean;
}

export interface OfficeDetails {
  size: OfficeSize;
  deskCount: number;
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
  fullName: string;
  email: string;
  phone: string;

  moveDate?: string; // ISO date, optional
  propertyType: PropertyType;

  /** The crew/van option's stable `value` slug, e.g. "1-man-van". */
  crewSize: string;
  /** Snapshot of the option's label at submission time — see CrewOption. */
  crewSizeLabel: string;

  // Exactly one of these is populated, matching propertyType.
  house?: HouseDetails;
  flat?: FlatDetails;
  office?: OfficeDetails;

  pickup: LocationDetails;
  drop: LocationDetails;
  /** Approximate distance between the two addresses, in miles. */
  approxDistanceMiles: number;

  inventoryItems: InventoryItems;
  boxesEstimate?: string;

  needsDisassembly: boolean;
  itemsForAssembly?: string; // only meaningful when needsDisassembly is true

  packingService: boolean;
  packingType?: PackingType; // only meaningful when packingService is true

  hasFragileItems: boolean;
  fragileDetails?: string; // only meaningful when hasFragileItems is true

  notes?: string; // free-text notes for the crew, optional
}

export interface QuoteRequestRecord extends QuoteRequestInput {
  id: string;
  reference: string;
  status: QuoteStatus;
  createdAt: string;
}