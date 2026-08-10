import { z } from "zod";

export const crewFormSchema = z.object({
  name: z.string().min(2, "Enter the crew member's name").max(120),
  phone: z.string().trim().min(10, "Enter a valid UK phone number").max(20),
  email: z.string().email("Enter a valid email address").optional().or(z.literal("")),
  title: z.string().min(2, "Enter a job title").max(80),
  active: z.boolean(),
  notes: z.string().max(1000).optional(),
});

export const crewUpdateSchema = crewFormSchema.partial();
