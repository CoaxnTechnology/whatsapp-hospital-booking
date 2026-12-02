import { z } from "zod";
import { nameSchema, phoneSchema } from "@/lib/validation/common.schema";

export const manualBookingSchema = z.object({
  doctorId: z.string().min(1),
  date: z.string().date(),
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
  patientName: nameSchema,
  patientMobile: phoneSchema,
  patientAge: z.coerce.number().int().min(0).max(130).optional(),
  patientGender: z.string().optional(),
  notes: z.string().optional(),
});

export type ManualBookingInput = z.infer<typeof manualBookingSchema>;

export const rescheduleSchema = z.object({
  appointmentId: z.string().min(1),
  date: z.string().date(),
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
});

export type RescheduleInput = z.infer<typeof rescheduleSchema>;

export const appointmentStatusSchema = z.object({
  appointmentId: z.string().min(1),
  status: z.enum(["CONFIRMED", "ARRIVED", "COMPLETED", "CANCELLED", "NO_SHOW"]),
});

export type AppointmentStatusInput = z.infer<typeof appointmentStatusSchema>;
