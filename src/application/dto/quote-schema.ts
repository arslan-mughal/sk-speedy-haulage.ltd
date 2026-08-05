import { z } from "zod";
import { PROPERTY_TYPES, OFFICE_SIZES, PACKING_TYPES } from "@/domain/entities/quote-request";

const ukPostcodeRegex = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;

const checklistSchema = z.record(z.string(), z.number().int().min(0).max(99));

const locationSchema = z
  .object({
    address: z.string().min(5, "Enter the full address").max(200),
    postcode: z
      .string()
      .trim()
      .regex(ukPostcodeRegex, "Enter a valid UK postcode"),
    floor: z.number({ error: "Select a floor" }).int().min(0).max(50),
    hasLift: z.boolean(),
    parkingAvailable: z.boolean(),
    parkingDistanceMeters: z.number().int().min(0).max(2000).optional(),
  })
  // Conditional requirement: distance to parking only matters once the
  // customer has told us parking is actually available.
  .refine((data) => !data.parkingAvailable || typeof data.parkingDistanceMeters === "number", {
    message: "Enter the distance from parking to the property",
    path: ["parkingDistanceMeters"],
  });

const houseSchema = z.object({
  bedrooms: z.number({ error: "Select the number of bedrooms" }).int().min(0).max(10),
  floors: z.number({ error: "Select the number of floors" }).int().min(1).max(4),
  hasGarage: z.boolean(),
  hasGarden: z.boolean(),
});

const flatSchema = z.object({
  bedrooms: z.number({ error: "Select the number of bedrooms" }).int().min(0).max(10),
  hasBalcony: z.boolean(),
});

const officeSchema = z.object({
  size: z.enum(OFFICE_SIZES, { error: "Select the office size" }),
  deskCount: z.number({ error: "Enter the number of desks" }).int().min(1).max(2000),
  hasItEquipment: z.boolean(),
  hasMeetingRoom: z.boolean(),
});

const houseInventorySchema = z.object({
  living: checklistSchema.optional(),
  kitchen: checklistSchema.optional(),
  bedrooms: z.array(checklistSchema).optional(),
  garage: checklistSchema.optional(),
  garden: checklistSchema.optional(),
});

const flatInventorySchema = z.object({
  main: checklistSchema.optional(),
  kitchen: checklistSchema.optional(),
  bedrooms: z.array(checklistSchema).optional(),
  balcony: checklistSchema.optional(),
});

const officeInventorySchema = z.object({
  furniture: checklistSchema.optional(),
  it: checklistSchema.optional(),
  meeting: checklistSchema.optional(),
});

export const quoteFormSchema = z
  .object({
    // 1. Personal information
    fullName: z.string().min(2, "Enter your full name").max(120),
    email: z.string().email("Enter a valid email address"),
    phone: z.string().trim().min(10, "Enter a valid UK phone number").max(20),

    // 2. General move details — exactly one of house/flat/office is used,
    // matching propertyType (enforced below in superRefine).
    moveDate: z.string().optional(),
    propertyType: z.enum(PROPERTY_TYPES, { error: "Select a property type" }),
    // Only the stable slug is submitted by the client — the human-readable
    // label is resolved and snapshotted server-side (see /api/quote) so a
    // tampered request body can't inject an arbitrary label into a lead.
    crewSize: z.string().min(1, "Select a crew / van size"),
    house: houseSchema.optional(),
    flat: flatSchema.optional(),
    office: officeSchema.optional(),

    // 3 & 4. Collection (pick-up) and delivery (drop-off) details
    pickup: locationSchema,
    drop: locationSchema,
    approxDistanceMiles: z
      .number({ error: "Enter the approximate distance" })
      .min(0, "Enter the approximate distance")
      .max(1000),

    // 5. Inventory & services
    inventoryItems: z.object({
      house: houseInventorySchema.optional(),
      flat: flatInventorySchema.optional(),
      office: officeInventorySchema.optional(),
    }),
    boxesEstimate: z.string().optional(),

    needsDisassembly: z.boolean(),
    itemsForAssembly: z.string().max(500).optional(),

    packingService: z.boolean(),
    packingType: z.enum(PACKING_TYPES).optional(),

    hasFragileItems: z.boolean(),
    fragileDetails: z.string().max(500).optional(),

    notes: z.string().max(2000).optional(),
  })
  .superRefine((data, ctx) => {
    // Exactly one property-type-specific block is required, matching
    // whichever property type the customer selected in step 2.
    if (data.propertyType === "HOUSE" && !data.house) {
      ctx.addIssue({ code: "custom", message: "Fill in the house details", path: ["house"] });
    }
    if (data.propertyType === "FLAT" && !data.flat) {
      ctx.addIssue({ code: "custom", message: "Fill in the flat details", path: ["flat"] });
    }
    if (data.propertyType === "OFFICE" && !data.office) {
      ctx.addIssue({ code: "custom", message: "Fill in the office details", path: ["office"] });
    }

    // Conditional requirement: if disassembly is needed, ask what needs it.
    if (data.needsDisassembly && !(data.itemsForAssembly?.trim().length ?? 0 > 0)) {
      ctx.addIssue({
        code: "custom",
        message: "List the items that need assembly or disassembly",
        path: ["itemsForAssembly"],
      });
    }

    // Conditional requirement: packing service needs a service level.
    if (data.packingService && !data.packingType) {
      ctx.addIssue({
        code: "custom",
        message: "Choose a packing service level",
        path: ["packingType"],
      });
    }

    // Conditional requirement: fragile items need a description.
    if (data.hasFragileItems && !(data.fragileDetails?.trim().length ?? 0 > 0)) {
      ctx.addIssue({
        code: "custom",
        message: "Describe the fragile / high-value items",
        path: ["fragileDetails"],
      });
    }
  });

export type QuoteFormValues = z.infer<typeof quoteFormSchema>;

// Per-step field groups, used to validate only the current step as the
// customer progresses through the wizard rather than the whole form at once.
export const quoteStepFields = [
  ["fullName", "email", "phone"],
  ["moveDate", "propertyType", "crewSize", "house", "flat", "office"],
  ["pickup"],
  ["drop", "approxDistanceMiles"],
  [
    "inventoryItems",
    "boxesEstimate",
    "needsDisassembly",
    "itemsForAssembly",
    "packingService",
    "packingType",
    "hasFragileItems",
    "fragileDetails",
    "notes",
  ],
] as const satisfies readonly (readonly (keyof QuoteFormValues)[])[];