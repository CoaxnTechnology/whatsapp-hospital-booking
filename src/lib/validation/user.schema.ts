import { z } from "zod";

export const hospitalUserSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Enter a valid email"),
  role: z.enum(["HOSPITAL_ADMIN", "RECEPTIONIST"]),
  password: z.string().min(8, "Password must be at least 8 characters").optional(),
});

export type HospitalUserInput = z.infer<typeof hospitalUserSchema>;
