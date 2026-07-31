import { z } from "zod";
import {
  PROPERTY_SIZES,
  PROPERTY_TYPES,
  PACKING_OPTIONS,
  TIME_WINDOWS,
} from "@/domain/entities/quote-request";

const ukPostcodeRegex = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;

const locationSchema = z.object({
  address: z.string().min(5, "Enter the full address").max(200),
  postcode: z
    .string()
    .trim()
    .regex(ukPostcodeRegex, "Enter a valid UK postcode"),
  propertyType: z.enum(PROPERTY_TYPES),
  floor: z.number({ error: "Enter a floor number" }).int().min(0, "Ground floor is 0").max(50),
  hasLift: z.boolean(),
  parkingAvailable: z.boolean(),
  parkingDistanceMeters: z.number().int().min(0).max(2000),
  narrowAccess: z.boolean(),
});

export const quoteFormSchema = z.object({
  // step 1 — locations
  pickup: locationSchema,
  drop: locationSchema,
  distanceMiles: z.number({ error: "Enter the approximate distance" }).min(0.5).max(1500),

  // step 2 — inventory
  propertySize: z.enum(PROPERTY_SIZES),
  boxCount: z.number().int().min(0).max(2000),
  needsDisassembly: z.boolean(),
  largeItems: z.string().max(500).optional(),
  hasPets: z.boolean(),

  // step 3 — extras
  packingOption: z.enum(PACKING_OPTIONS),
  needsStorage: z.boolean(),
  storageWeeks: z.number().int().min(0).max(104),
  needsInsuranceCover: z.boolean(),
  highValueItemsNote: z.string().max(500).optional(),
  needsCleaning: z.boolean(),
  needsRubbishRemoval: z.boolean(),

  // step 4 — timing
  moveDate: z.string().optional(),
  flexibleDate: z.boolean(),
  preferredTimeWindow: z.enum(TIME_WINDOWS),

  // step 5 — contact
  fullName: z.string().min(2, "Enter your full name").max(120),
  email: z.string().email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .min(10, "Enter a valid UK phone number")
    .max(20),
  notes: z.string().max(1000).optional(),
});

export type QuoteFormValues = z.infer<typeof quoteFormSchema>;

// Per-step field groups, used to validate only the current step as the
// customer progresses through the wizard rather than the whole form at once.
export const quoteStepFields = [
  ["pickup", "drop", "distanceMiles"],
  ["propertySize", "boxCount", "needsDisassembly", "largeItems", "hasPets"],
  [
    "packingOption",
    "needsStorage",
    "storageWeeks",
    "needsInsuranceCover",
    "highValueItemsNote",
    "needsCleaning",
    "needsRubbishRemoval",
  ],
  ["moveDate", "flexibleDate", "preferredTimeWindow"],
  ["fullName", "email", "phone", "notes"],
] as const satisfies readonly (readonly (keyof QuoteFormValues)[])[];
