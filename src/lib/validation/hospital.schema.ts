import { z } from "zod";

export const hospitalSchema = z.object({
  name: z.string().min(2, "Name is required"),
  address: z.string().optional(),
  contactPerson: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  logoUrl: z.string().url().optional().or(z.literal("")),
  timezone: z.string().min(1),
});

export type HospitalInput = z.infer<typeof hospitalSchema>;

// Hospital Admin's own first-user account, created together with the hospital.
export const hospitalWithAdminSchema = hospitalSchema.extend({
  adminName: z.string().min(2, "Admin name is required"),
  adminEmail: z.string().email("Enter a valid email"),
  adminPassword: z.string().min(8, "Password must be at least 8 characters"),
});

export type HospitalWithAdminInput = z.infer<typeof hospitalWithAdminSchema>;
