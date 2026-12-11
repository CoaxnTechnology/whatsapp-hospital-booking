import { z } from "zod";
import { nameSchema, indianMobileSchema } from "@/lib/validation/common.schema";

export const hospitalSchema = z.object({
  name: nameSchema,
  address: z.string().optional(),
  contactPerson: nameSchema.optional().or(z.literal("")),
  email: z.string().email().optional().or(z.literal("")),
  phone: indianMobileSchema.optional().or(z.literal("")),
  logoUrl: z.string().url().optional().or(z.literal("")),
  timezone: z.string().min(1),
});

export type HospitalInput = z.infer<typeof hospitalSchema>;

// Hospital Admin's own first-user account, created together with the hospital.
export const hospitalWithAdminSchema = hospitalSchema.extend({
  adminName: nameSchema,
  adminEmail: z.string().email("Enter a valid email"),
  adminPassword: z.string().min(8, "Password must be at least 8 characters"),
  trialDays: z.coerce.number().int().min(1, "Must be at least 1 day").max(365, "Keep it under a year"),
});

export type HospitalWithAdminInput = z.infer<typeof hospitalWithAdminSchema>;
