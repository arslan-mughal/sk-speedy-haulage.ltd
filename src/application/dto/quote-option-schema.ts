import { z } from "zod";
import { QUOTE_OPTION_GROUPS } from "@/domain/entities/quote-option";

export const quoteOptionGroupSchema = z.enum(QUOTE_OPTION_GROUPS);

export const quoteOptionFormSchema = z.object({
  label: z.string().trim().min(1, "Enter a label").max(80),
  description: z.string().trim().max(160).optional(),
  enabled: z.boolean(),
});

export type QuoteOptionFormValues = z.infer<typeof quoteOptionFormSchema>;

export const quoteOptionReorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});
