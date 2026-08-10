import { z } from "zod";
import { PROPERTY_TYPES } from "@/domain/entities/quote-request";
import { JOB_CREW_ROLES, JOB_PHOTO_CATEGORIES, JOB_SIGNATURE_TYPES, JOB_STAGES, JOB_STATUSES } from "@/domain/entities/job-sheet";

const ukPostcodeRegex = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;

const locationSchema = z.object({
  address: z.string().min(5, "Enter the full address").max(200),
  postcode: z.string().trim().regex(ukPostcodeRegex, "Enter a valid UK postcode"),
  floor: z.number().int().min(0).max(50),
  hasLift: z.boolean(),
  parkingAvailable: z.boolean(),
  parkingDistanceMeters: z.number().int().min(0).max(2000).optional(),
});

export const jobSheetFormSchema = z.object({
  quoteRequestId: z.string().min(1).optional(),

  customerName: z.string().min(2, "Enter the customer's name").max(120),
  customerEmail: z.string().email("Enter a valid email address"),
  customerPhone: z.string().trim().min(10, "Enter a valid UK phone number").max(20),

  propertyType: z.enum(PROPERTY_TYPES),
  moveDate: z.string().optional(),
  scheduledStart: z.string().optional(),
  scheduledEnd: z.string().optional(),

  pickup: locationSchema,
  drop: locationSchema,
  approxDistanceMiles: z.number().int().min(0).max(2000).optional(),

  inventoryItems: z.record(z.string(), z.unknown()).optional(),
  boxesEstimate: z.string().max(50).optional(),

  needsDisassembly: z.boolean(),
  itemsForAssembly: z.string().max(1000).optional(),

  packingService: z.boolean(),
  packingType: z.string().max(50).optional(),
  packingTypeLabel: z.string().max(120).optional(),

  hasFragileItems: z.boolean(),
  fragileDetails: z.string().max(1000).optional(),

  internalNotes: z.string().max(4000).optional(),
});

export const jobSheetUpdateSchema = jobSheetFormSchema.partial();

export const jobStatusUpdateSchema = z.object({
  status: z.enum(JOB_STATUSES),
});

export const jobCrewAssignSchema = z.object({
  crewId: z.string().min(1),
  role: z.enum(JOB_CREW_ROLES),
});

export const jobVehicleAssignSchema = z.object({
  vehicleId: z.string().min(1),
});

export const jobChecklistUpdateSchema = z.object({
  checklist: z.array(
    z.object({
      id: z.string(),
      stage: z.enum(JOB_STAGES),
      label: z.string(),
      checked: z.boolean(),
      checkedAt: z.string().optional(),
    })
  ),
});

export const jobTimeLogClockInSchema = z.object({
  action: z.literal("clockIn"),
  crewId: z.string().min(1),
  stage: z.enum(JOB_STAGES),
  notes: z.string().max(500).optional(),
});

export const jobTimeLogClockOutSchema = z.object({
  action: z.literal("clockOut"),
  timeLogId: z.string().min(1),
  notes: z.string().max(500).optional(),
});

export const jobTimeLogSchema = z.discriminatedUnion("action", [
  jobTimeLogClockInSchema,
  jobTimeLogClockOutSchema,
]);

export const jobPhotoSchema = z.object({
  category: z.enum(JOB_PHOTO_CATEGORIES),
  dataUrl: z.string().min(50, "Photo data is required"),
  caption: z.string().max(300).optional(),
});

export const jobSignatureSchema = z.object({
  type: z.enum(JOB_SIGNATURE_TYPES),
  signedName: z.string().min(2, "Enter the signee's name").max(120),
  dataUrl: z.string().min(50, "Signature data is required"),
});

export const jobChargeSchema = z.object({
  label: z.string().min(2, "Enter a description").max(120),
  amountPence: z.number().int(),
  note: z.string().max(300).optional(),
});

export const jobCrewNotesSchema = z.object({
  crewNotes: z.string().max(4000),
});
