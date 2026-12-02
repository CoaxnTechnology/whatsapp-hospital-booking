import { z } from "zod";

// Shared across person/hospital name fields — rejects digits/symbols while
// allowing the punctuation real names actually use (O'Brien, Jean-Luc, Dr. ...).
export const nameSchema = z
  .string()
  .min(2, "Name must be at least 2 characters")
  .regex(/^[A-Za-z][A-Za-z .'-]*$/, "Name can only contain letters");

export const phoneSchema = z.string().regex(/^\+?[0-9\s-]{7,15}$/, "Enter a valid phone number");
