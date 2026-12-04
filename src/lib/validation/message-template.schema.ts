import { z } from "zod";

export const messageTemplateKeySchema = z.enum([
  "WELCOME",
  "BOOKING_CONFIRMED",
  "RESCHEDULED",
  "CANCELLED",
  "CONTACT_RECEPTION",
  "NO_UPCOMING_APPOINTMENTS",
  "APPOINTMENT_COMPLETED",
  "SELECT_DOCTOR_PROMPT",
  "SELECT_DATE_PROMPT",
  "SELECT_SLOT_PROMPT",
  "ASK_PATIENT_NAME",
  "ASK_PATIENT_AGE",
  "ASK_PATIENT_GENDER",
  "CONFIRM_BOOKING_PROMPT",
  "SELECT_APPOINTMENT_PROMPT",
  "CANCEL_CONFIRM_PROMPT",
  "INVALID_INPUT",
  "NO_SLOTS",
]);

export const upsertMessageTemplateSchema = z.object({
  key: messageTemplateKeySchema,
  body: z.string().trim().min(1, "Message can't be empty").max(1000, "Keep it under 1000 characters"),
});

export type UpsertMessageTemplateInput = z.infer<typeof upsertMessageTemplateSchema>;
