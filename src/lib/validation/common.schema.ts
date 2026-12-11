import { z } from "zod";

// Shared across person/hospital name fields — rejects digits/symbols while
// allowing the punctuation real names actually use (O'Brien, Jean-Luc, Dr. ...).
export const nameSchema = z
  .string()
  .min(2, "Name must be at least 2 characters")
  .regex(/^[A-Za-z][A-Za-z .'-]*$/, "Name can only contain letters");

export const phoneSchema = z.string().regex(/^\+?[0-9\s-]{7,15}$/, "Enter a valid phone number");

// Indian mobile numbers only: exactly 10 digits, first digit 6-9 — used for
// the hospital's own contact number (super admin), not WhatsApp patient
// numbers, which arrive with a country code and go through phoneSchema.
export const indianMobileSchema = z
  .string()
  .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number");
