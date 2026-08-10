import { z } from "zod";

export const vehicleFormSchema = z.object({
  name: z.string().min(2, "Enter the vehicle name").max(80),
  registration: z.string().min(2, "Enter the registration").max(20),
  type: z.string().min(2, "Enter the vehicle type").max(80),
  capacity: z.string().max(80).optional(),
  active: z.boolean(),
  notes: z.string().max(1000).optional(),
});

export const vehicleUpdateSchema = vehicleFormSchema.partial();
