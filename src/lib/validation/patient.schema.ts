import { z } from "zod";
import { nameSchema, phoneSchema } from "@/lib/validation/common.schema";

export const patientSchema = z.object({
  name: nameSchema,
  mobileNumber: phoneSchema,
  age: z.coerce.number().int().min(0).max(130).optional(),
  gender: z.string().optional(),
});

export type PatientInput = z.infer<typeof patientSchema>;
