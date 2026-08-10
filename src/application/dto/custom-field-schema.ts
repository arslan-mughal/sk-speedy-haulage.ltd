import { z } from "zod";
import { CUSTOM_FIELD_TYPES } from "@/domain/entities/custom-field";
import { QUOTE_STEPS } from "@/domain/entities/field-config";

export const customFieldStepSchema = z.enum(QUOTE_STEPS);
export const customFieldTypeSchema = z.enum(CUSTOM_FIELD_TYPES);

export const customFieldFormSchema = z
  .object({
    label: z.string().trim().min(1, "Enter a label").max(80),
    type: customFieldTypeSchema,
    options: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
    required: z.boolean(),
    enabled: z.boolean(),
  })
  .refine((data) => data.type !== "select" || (data.options && data.options.length > 0), {
    message: "Add at least one choice for a dropdown field",
    path: ["options"],
  });

export type CustomFieldFormValues = z.infer<typeof customFieldFormSchema>;

export const customFieldReorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});
