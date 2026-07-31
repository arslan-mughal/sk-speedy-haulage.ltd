/**
 * Domain-level types for a quote request.
 *
 * These are intentionally decoupled from Prisma's generated enums. The
 * infrastructure layer (src/infrastructure/repositories) maps between these
 * and the persistence model. That keeps the pricing engine and forms testable
 * and swappable without touching the database layer.
 */

export const PROPERTY_TYPES = [
  "FLAT",
  "HOUSE",
  "OFFICE",
  "STORAGE_UNIT",
  "OTHER",
] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const PROPERTY_SIZES = [
  "STUDIO",
  "ONE_BED",
  "TWO_BED",
  "THREE_BED",
  "FOUR_PLUS_BED",
  "OFFICE_SMALL",
  "OFFICE_LARGE",
] as const;
export type PropertySize = (typeof PROPERTY_SIZES)[number];

export const QUOTE_STATUSES = [
  "NEW",
  "CONTACTED",
  "QUOTED",
  "BOOKED",
  "DECLINED",
  "COMPLETED",
] as const;
export type QuoteStatus = (typeof QUOTE_STATUSES)[number];

// NONE = customer packs everything themselves
// MATERIALS_ONLY = we drop off boxes/tape/wrap, customer packs
// FULL_PACK = we pack everything for them
export const PACKING_OPTIONS = ["NONE", "MATERIALS_ONLY", "FULL_PACK"] as const;
export type PackingOption = (typeof PACKING_OPTIONS)[number];

export const TIME_WINDOWS = ["MORNING", "AFTERNOON", "FLEXIBLE"] as const;
export type TimeWindow = (typeof TIME_WINDOWS)[number];

export interface LocationDetails {
  address: string;
  postcode: string;
  propertyType: PropertyType;
  floor: number;
  hasLift: boolean;
  parkingAvailable: boolean;
  parkingDistanceMeters: number;
  narrowAccess: boolean; // narrow street / restricted vehicle access
}

export interface QuoteRequestInput {
  fullName: string;
  email: string;
  phone: string;
  notes?: string;

  moveDate?: string; // ISO date, optional
  flexibleDate: boolean;
  preferredTimeWindow: TimeWindow;

  pickup: LocationDetails;
  drop: LocationDetails;
  distanceMiles: number;

  propertySize: PropertySize;
  boxCount: number;
  needsDisassembly: boolean;
  largeItems?: string;
  hasPets: boolean;

  packingOption: PackingOption;
  needsStorage: boolean;
  storageWeeks: number;
  needsInsuranceCover: boolean;
  highValueItemsNote?: string;
  needsCleaning: boolean;
  needsRubbishRemoval: boolean;
}

export interface QuoteEstimate {
  vehicleRecommendation: string;
  crewSize: number;
  estimatedPriceLowPence: number;
  estimatedPriceHighPence: number;
  breakdown: QuoteLineItem[];
  vatEnabled: boolean;
  vatRatePercent: number;
}

export interface QuoteLineItem {
  label: string;
  amountPence: number;
}

export interface QuoteRequestRecord extends QuoteRequestInput, QuoteEstimate {
  id: string;
  reference: string;
  status: QuoteStatus;
  createdAt: string;
}
