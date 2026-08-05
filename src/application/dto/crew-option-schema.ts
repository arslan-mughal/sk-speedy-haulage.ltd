import { z } from "zod";

export const crewOptionFormSchema = z.object({
  label: z.string().trim().min(2, "Enter a label").max(80),
  description: z.string().trim().max(160).optional(),
  enabled: z.boolean(),
});

export type CrewOptionFormValues = z.infer<typeof crewOptionFormSchema>;

export const crewOptionReorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});
