import { z } from "zod";
import { QUOTE_STEPS } from "@/domain/entities/field-config";

export const quoteStepSchema = z.enum(QUOTE_STEPS);

export const fieldConfigFormSchema = z.object({
  label: z.string().trim().min(1, "Enter a label").max(120),
  required: z.boolean(),
  enabled: z.boolean(),
});

export type FieldConfigFormValues = z.infer<typeof fieldConfigFormSchema>;

export const fieldConfigReorderSchema = z.object({
  orderedFieldKeys: z.array(z.string().min(1)).min(1),
});
