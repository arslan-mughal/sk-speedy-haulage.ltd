/**
 * Domain-level types for the Job Sheet Management system — the operational
 * record for an actual move, from scheduling through to completion.
 *
 * A job sheet can be created from a BOOKED QuoteRequest (customer, property
 * and location details are copied across as a snapshot — same pattern as
 * QuoteRequest itself uses for crewSize/officeSize) or created from scratch
 * for moves booked outside the online quote flow.
 */

import type {
  PropertyType,
  InventoryItems,
} from "@/domain/entities/quote-request";

export const JOB_STATUSES = [
  "DRAFT",
  "SCHEDULED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

export const JOB_STAGES = [
  "PRE_MOVE",
  "LOADING",
  "TRANSIT",
  "UNLOADING",
  "COMPLETION",
] as const;
export type JobStage = (typeof JOB_STAGES)[number];

export const JOB_STAGE_LABELS: Record<JobStage, string> = {
  PRE_MOVE: "Pre-move",
  LOADING: "Loading",
  TRANSIT: "Transit",
  UNLOADING: "Unloading",
  COMPLETION: "Completion",
};

export const JOB_CREW_ROLES = ["LEAD", "DRIVER", "PORTER"] as const;
export type JobCrewRole = (typeof JOB_CREW_ROLES)[number];

export const JOB_PHOTO_CATEGORIES = ["BEFORE", "AFTER", "DAMAGE", "OTHER"] as const;
export type JobPhotoCategory = (typeof JOB_PHOTO_CATEGORIES)[number];

export const JOB_SIGNATURE_TYPES = ["CUSTOMER", "CREW"] as const;
export type JobSignatureType = (typeof JOB_SIGNATURE_TYPES)[number];

export interface JobLocationDetails {
  address: string;
  postcode: string;
  floor: number;
  hasLift: boolean;
  parkingAvailable: boolean;
  parkingDistanceMeters?: number;
}

export interface ChecklistItem {
  id: string;
  stage: JobStage;
  label: string;
  checked: boolean;
  checkedAt?: string;
}

export interface JobCrewAssignmentRecord {
  id: string;
  crewId: string;
  name: string;
  phone: string;
  title: string;
  role: JobCrewRole;
}

export interface JobVehicleAssignmentRecord {
  id: string;
  vehicleId: string;
  name: string;
  registration: string;
  type: string;
}

export interface JobTimeLogRecord {
  id: string;
  crewId: string;
  crewName: string;
  stage: JobStage;
  clockIn: string;
  clockOut?: string;
  notes?: string;
}

export interface JobPhotoRecord {
  id: string;
  category: JobPhotoCategory;
  dataUrl: string;
  caption?: string;
  createdAt: string;
}

export interface JobSignatureRecord {
  id: string;
  type: JobSignatureType;
  signedName: string;
  dataUrl: string;
  signedAt: string;
}

export interface JobChargeRecord {
  id: string;
  label: string;
  amountPence: number;
  note?: string;
  createdAt: string;
}

export interface JobSheetInput {
  quoteRequestId?: string;

  customerName: string;
  customerEmail: string;
  customerPhone: string;

  propertyType: PropertyType;
  moveDate?: string;
  scheduledStart?: string;
  scheduledEnd?: string;

  pickup: JobLocationDetails;
  drop: JobLocationDetails;
  approxDistanceMiles?: number;

  inventoryItems?: InventoryItems;
  boxesEstimate?: string;

  needsDisassembly: boolean;
  itemsForAssembly?: string;

  packingService: boolean;
  packingType?: string;
  packingTypeLabel?: string;

  hasFragileItems: boolean;
  fragileDetails?: string;

  internalNotes?: string;
}

export interface JobSheetRecord extends JobSheetInput {
  id: string;
  jobNumber: string;
  status: JobStatus;
  crewNotes?: string;
  checklist: ChecklistItem[];
  completedAt?: string;
  createdAt: string;
  updatedAt: string;

  /**
   * Read-only snapshot of the quote's admin-created custom field answers
   * (see CustomField in the Prisma schema), copied across at conversion
   * time. Undefined for job sheets created from scratch, or where the
   * source quote had no custom fields answered.
   */
  customFieldValues?: Record<string, string | number | boolean>;

  crew: JobCrewAssignmentRecord[];
  vehicles: JobVehicleAssignmentRecord[];
  timeLogs: JobTimeLogRecord[];
  photos: JobPhotoRecord[];
  signatures: JobSignatureRecord[];
  charges: JobChargeRecord[];

  /** Summary of the linked invoice, if one has been raised for this job. */
  invoice?: { id: string; invoiceNumber: string; status: string };

  /** Summary of the review request auto-sent when this job was completed, if any. */
  reviewRequest?: { status: string; emailSentAt?: string; whatsappSentAt?: string };
}

/**
 * Default checklist template, applied when a job sheet is first created.
 * Admins tick items off as the job progresses; the set itself isn't
 * currently admin-editable (kept simple — see JobSheet.checklist in the
 * Prisma schema for why this is JSON rather than a table).
 */
export function buildDefaultChecklist(): ChecklistItem[] {
  const items: Array<[JobStage, string]> = [
    ["PRE_MOVE", "Confirm move date & address with customer"],
    ["PRE_MOVE", "Crew & vehicle briefed"],
    ["PRE_MOVE", "Packing materials loaded"],
    ["LOADING", "Protect floors & doorways at pickup"],
    ["LOADING", "Fragile items wrapped & labelled"],
    ["LOADING", "Inventory checked against list"],
    ["LOADING", "Vehicle loaded & secured"],
    ["TRANSIT", "Route confirmed"],
    ["TRANSIT", "Customer notified of ETA"],
    ["UNLOADING", "Protect floors & doorways at delivery"],
    ["UNLOADING", "Items placed in correct rooms"],
    ["UNLOADING", "Assembly completed (if required)"],
    ["COMPLETION", "Inventory checked off at delivery"],
    ["COMPLETION", "Customer walkthrough completed"],
    ["COMPLETION", "Customer signature obtained"],
    ["COMPLETION", "Vehicle & equipment checked back in"],
  ];

  return items.map(([stage, label], index) => ({
    id: `${stage.toLowerCase()}-${index}`,
    stage,
    label,
    checked: false,
  }));
}

/**
 * The job sheet's own identifying number. Pass the source quote's
 * `reference` when converting a booked lead — the same "SKSR-482913" then
 * identifies this move across the lead, the job sheet, and (via
 * PrismaInvoiceRepository.createFromJobSheet, which reuses jobNumber the
 * same way) its invoice too. Falls back to a fresh "JOB-######" only for
 * job sheets created from scratch, with no quote to inherit a reference
 * from — see PrismaJobSheetRepository.create vs createFromQuote.
 */
function generateJobNumber(preferredNumber?: string): string {
  if (preferredNumber) return preferredNumber;
  const digits = Math.floor(100000 + Math.random() * 900000);
  return `JOB-${digits}`;
}

export { generateJobNumber };
