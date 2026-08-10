import { z } from "zod";
import { PROPERTY_TYPES } from "@/domain/entities/quote-request";
import type { FieldConfigRecord } from "@/domain/entities/field-config";
import type { CustomFieldRecord } from "@/domain/entities/custom-field";

const ukPostcodeRegex = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;

const checklistSchema = z.record(z.string(), z.number().int().min(0).max(99));

// A single admin-created custom field's answer — text/textarea/select all
// submit a string, number fields a number, toggles a boolean. Keyed by
// CustomField.key at the top level (see buildQuoteFormSchema below).
const customFieldValueSchema = z.union([z.string().max(2000), z.number(), z.boolean()]);

/**
 * Admins can mark most fields optional from /admin/quote-fields (see
 * FieldConfig). Rather than a single static schema, the form schema is
 * built at request time from the current FieldConfig rows — one lenient
 * branch (present-or-not, format still checked if a value IS given) and
 * one strict branch (today's hardcoded rule) per field, chosen by
 * `effectiveRequired`. Both the client (quote-wizard.tsx) and the server
 * (/api/quote) build the schema from the same DB-fetched configs, so
 * validation never disagrees between the two.
 */
function effectiveRequired(configs: Record<string, FieldConfigRecord>, key: string): boolean {
  const cfg = configs[key];
  if (!cfg) return true; // no override on file yet — fall back to the original hardcoded rule
  return cfg.enabled && cfg.required;
}

function requiredText<S extends z.ZodString>(
  configs: Record<string, FieldConfigRecord>,
  key: string,
  strict: S
) {
  return effectiveRequired(configs, key) ? strict : z.string().max(2000).optional();
}

function requiredNumber<N extends z.ZodNumber>(
  configs: Record<string, FieldConfigRecord>,
  key: string,
  strict: N
) {
  return effectiveRequired(configs, key) ? strict : strict.optional();
}

function buildLocationSchema(configs: Record<string, FieldConfigRecord>, prefix: "pickup" | "drop") {
  return z
    .object({
      address: requiredText(configs, `${prefix}.address`, z.string().min(5, "Enter the full address").max(200)),
      postcode: requiredText(
        configs,
        `${prefix}.postcode`,
        z.string().trim().regex(ukPostcodeRegex, "Enter a valid UK postcode")
      ),
      floor: requiredNumber(configs, `${prefix}.floor`, z.number({ error: "Select a floor" }).int().min(0).max(50)),
      hasLift: z.boolean(),
      parkingAvailable: z.boolean(),
      parkingDistanceMeters: z.number().int().min(0).max(2000).optional(),
    })
    // Conditional requirement: distance to parking only matters once the
    // customer has told us parking is actually available (and the field
    // itself hasn't been hidden by an admin).
    .refine(
      (data) =>
        !effectiveRequired(configs, `${prefix}.parkingDistanceMeters`) ||
        !data.parkingAvailable ||
        typeof data.parkingDistanceMeters === "number",
      {
        message: "Enter the distance from parking to the property",
        path: ["parkingDistanceMeters"],
      }
    );
}

function buildHouseSchema(configs: Record<string, FieldConfigRecord>) {
  return z.object({
    bedrooms: requiredNumber(
      configs,
      "house.bedrooms",
      z.number({ error: "Select the number of bedrooms" }).int().min(0).max(50)
    ),
    floors: requiredNumber(
      configs,
      "house.floors",
      z.number({ error: "Select the number of floors" }).int().min(1).max(4)
    ),
    hasGarage: z.boolean(),
    hasGarden: z.boolean(),
  });
}

function buildFlatSchema(configs: Record<string, FieldConfigRecord>) {
  return z.object({
    bedrooms: requiredNumber(
      configs,
      "flat.bedrooms",
      z.number({ error: "Select the number of bedrooms" }).int().min(0).max(50)
    ),
    hasBalcony: z.boolean(),
  });
}

function buildOfficeSchema(configs: Record<string, FieldConfigRecord>) {
  return z.object({
    // Free-text value, resolved against admin-managed options server-side
    // (see /api/quote) — same pattern as crewSize. Locked field: always required.
    size: z.string().min(1, "Select the office size"),
    deskCount: requiredNumber(
      configs,
      "office.deskCount",
      z.number({ error: "Enter the number of desks" }).int().min(1).max(2000)
    ),
    hasItEquipment: z.boolean(),
    hasMeetingRoom: z.boolean(),
  });
}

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

/**
 * Builds the quote form's zod schema from the current admin field
 * configuration. Pass `{}` to get the original, fully-required baseline
 * (every field falls back to its hardcoded rule — see effectiveRequired).
 *
 * `customFieldsList` is the full, enabled set of admin-created fields
 * across every step (see /admin/quote-fields) — used here only for the
 * final defense-in-depth required-check at submit time. Per-step gating as
 * the customer moves through the wizard is handled separately in
 * quote-wizard.tsx, since a single flat superRefine here can't tell which
 * step is currently being validated.
 */
export function buildQuoteFormSchema(
  configs: Record<string, FieldConfigRecord> = {},
  customFieldsList: CustomFieldRecord[] = []
) {
  return z
    .object({
      // 1. Personal information
      fullName: requiredText(configs, "fullName", z.string().min(2, "Enter your full name").max(120)),
      email: requiredText(configs, "email", z.string().email("Enter a valid email address")),
      phone: requiredText(configs, "phone", z.string().trim().min(10, "Enter a valid UK phone number").max(20)),

      // 2. General move details — exactly one of house/flat/office is used,
      // matching propertyType (enforced below in superRefine).
      moveDate: z.string().optional(),
      propertyType: z.enum(PROPERTY_TYPES, { error: "Select a property type" }),
      // Only the stable slug is submitted by the client — the human-readable
      // label is resolved and snapshotted server-side (see /api/quote) so a
      // tampered request body can't inject an arbitrary label into a lead.
      crewSize: effectiveRequired(configs, "crewSize")
        ? z.string().min(1, "Select a crew / van size")
        : z.string().optional(),
      house: buildHouseSchema(configs).optional(),
      flat: buildFlatSchema(configs).optional(),
      office: buildOfficeSchema(configs).optional(),

      // 3 & 4. Collection (pick-up) and delivery (drop-off) details
      pickup: buildLocationSchema(configs, "pickup"),
      drop: buildLocationSchema(configs, "drop"),
      approxDistanceMiles: requiredNumber(
        configs,
        "approxDistanceMiles",
        z.number({ error: "Enter the approximate distance" }).min(0, "Enter the approximate distance").max(1000)
      ),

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
      // Free-text value, resolved server-side like crewSize/office.size.
      packingType: z.string().optional(),

      hasFragileItems: z.boolean(),
      fragileDetails: z.string().max(500).optional(),

      notes: z.string().max(2000).optional(),

      // Answers to admin-created custom fields (see /admin/quote-fields),
      // keyed by CustomField.key. No `.default({})` here on purpose — RHF's
      // defaultValues already seeds this as {} at runtime (see
      // quote-wizard.tsx), and adding a zod-level default would make this
      // field's input type (optional) diverge from its output type
      // (required), which breaks zodResolver's inferred FieldValues type
      // against QuoteFormValues.
      customFields: z.record(z.string(), customFieldValueSchema).optional(),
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

      // Admin-created custom fields marked required (see /admin/quote-fields).
      // Toggles are always "answered" true/false, so only text/number/select
      // types need a presence check here.
      for (const field of customFieldsList) {
        if (!field.required || field.type === "toggle") continue;
        const value = data.customFields?.[field.key];
        const isEmpty =
          value === undefined || value === null || (typeof value === "string" && value.trim().length === 0);
        if (isEmpty) {
          ctx.addIssue({
            code: "custom",
            message: `${field.label} is required`,
            path: ["customFields", field.key],
          });
        }
      }
    });
}

// The static baseline schema — used for the exported QuoteFormValues type.
// Every field the admin can mark optional is typed as optional here too
// (see requiredText/requiredNumber), so the TS type stays valid regardless
// of what the live FieldConfig rows say; the *runtime* strictness is what
// actually varies, via buildQuoteFormSchema(configs) above.
export const quoteFormSchema = buildQuoteFormSchema();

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