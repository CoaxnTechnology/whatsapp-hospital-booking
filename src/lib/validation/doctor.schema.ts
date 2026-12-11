import { z } from "zod";
import { nameSchema } from "@/lib/validation/common.schema";

export const doctorSchema = z.object({
  name: nameSchema,
  specialization: z.string().min(2, "Specialization is required"),
  qualification: z.string().optional(),
  profileImageUrl: z.string().url().optional().or(z.literal("")),
  consultationDuration: z.coerce.number().int().min(5).max(180),
  fee: z.coerce.number().min(0).optional(),
});

export type DoctorInput = z.infer<typeof doctorSchema>;

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const scheduleEntrySchema = z
  .object({
    weekday: z.coerce.number().int().min(0).max(6),
    startTime: z.string().regex(timeRegex, "Use HH:MM"),
    endTime: z.string().regex(timeRegex, "Use HH:MM"),
    breakStart: z.string().regex(timeRegex).optional().or(z.literal("")),
    breakEnd: z.string().regex(timeRegex).optional().or(z.literal("")),
  })
  .refine((v) => v.startTime < v.endTime, {
    message: "Start time must be before end time",
    path: ["endTime"],
  })
  .refine((v) => Boolean(v.breakStart) === Boolean(v.breakEnd), {
    message: "Enter both break start and end, or leave both blank",
    path: ["breakEnd"],
  })
  .refine((v) => !v.breakStart || !v.breakEnd || v.breakStart < v.breakEnd, {
    message: "Break start must be before break end",
    path: ["breakEnd"],
  })
  .refine(
    (v) => !v.breakStart || !v.breakEnd || (v.breakStart >= v.startTime && v.breakEnd <= v.endTime),
    { message: "Break must be within working hours", path: ["breakStart"] },
  );

export type ScheduleEntryInput = z.infer<typeof scheduleEntrySchema>;

export const unavailableDateSchema = z.object({
  unavailableDate: z.string().date(),
  reason: z.string().optional(),
});

export type UnavailableDateInput = z.infer<typeof unavailableDateSchema>;
