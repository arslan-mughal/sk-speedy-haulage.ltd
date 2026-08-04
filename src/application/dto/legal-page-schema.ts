import { z } from "zod";
import { LEGAL_PAGE_SLUGS } from "@/domain/entities/legal-page";

export const legalPageSlugSchema = z.enum(LEGAL_PAGE_SLUGS);

export const legalPageFormSchema = z.object({
  title: z.string().min(1, "Required").max(120),
  content: z.string().min(1, "Required").max(20000),
});

export type LegalPageFormValues = z.infer<typeof legalPageFormSchema>;
