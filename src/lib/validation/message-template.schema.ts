import { z } from "zod";

export const messageTemplateKeySchema = z.enum([
  "WELCOME",
  "BOOKING_CONFIRMED",
  "RESCHEDULED",
  "CANCELLED",
  "CONTACT_RECEPTION",
  "NO_UPCOMING_APPOINTMENTS",
  "APPOINTMENT_COMPLETED",
]);

export const upsertMessageTemplateSchema = z.object({
  key: messageTemplateKeySchema,
  body: z.string().trim().min(1, "Message can't be empty").max(1000, "Keep it under 1000 characters"),
});

export type UpsertMessageTemplateInput = z.infer<typeof upsertMessageTemplateSchema>;
