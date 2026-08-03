import { z } from "zod";

export const settingsFormSchema = z.object({
  name: z.string().min(1, "Required").max(60),
  fullName: z.string().min(1, "Required").max(120),
  tagline: z.string().min(1, "Required").max(160),
  description: z.string().min(1, "Required").max(300),

  phone: z.string().min(6, "Enter a valid phone number").max(30),
  email: z.string().email("Enter a valid email address"),
  whatsappNumber: z
    .union([z.literal(""), z.string().regex(/^\d{7,15}$/, "Digits only, e.g. 447123456789")])
    .optional(),

  addressLine1: z.string().max(120).optional(),
  addressLocality: z.string().max(80).optional(),
  addressPostcode: z.string().max(12).optional(),

  hours: z
    .array(
      z.object({
        days: z.string().min(1, "Required").max(60),
        time: z.string().min(1, "Required").max(80),
      })
    )
    .min(1, "Add at least one row"),

  facebookUrl: z.union([z.literal(""), z.string().url("Enter a valid URL")]).optional(),
  instagramUrl: z.union([z.literal(""), z.string().url("Enter a valid URL")]).optional(),

  quoteReferencePrefix: z
    .union([
      z.literal(""),
      z
        .string()
        .trim()
        .regex(/^[A-Za-z0-9]{2,8}$/, "2–8 letters/numbers, no spaces"),
    ])
    .optional(),
});

export type SettingsFormValues = z.infer<typeof settingsFormSchema>;
