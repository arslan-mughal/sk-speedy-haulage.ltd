import { z } from "zod";

export const settingsFormSchema = z.object({
  name: z.string().min(1, "Required").max(60),
  fullName: z.string().min(1, "Required").max(120),
  tagline: z.string().min(1, "Required").max(160),
  description: z.string().min(1, "Required").max(300),

  phone: z.string().min(6, "Enter a valid phone number").max(30),
  email: z.string().email("Enter a valid email address"),

  addressLine1: z.string().min(1, "Required").max(120),
  addressLocality: z.string().min(1, "Required").max(80),
  addressPostcode: z.string().min(1, "Required").max(12),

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
});

export type SettingsFormValues = z.infer<typeof settingsFormSchema>;
