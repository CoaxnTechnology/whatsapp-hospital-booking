import { z } from "zod";
import { nameSchema } from "@/lib/validation/common.schema";

export const hospitalUserSchema = z.object({
  name: nameSchema,
  email: z.string().email("Enter a valid email"),
  role: z.enum(["HOSPITAL_ADMIN", "RECEPTIONIST"]),
  password: z.string().min(8, "Password must be at least 8 characters").optional(),
});

export type HospitalUserInput = z.infer<typeof hospitalUserSchema>;
