"use server";

import { revalidatePath } from "next/cache";
import { requireHospitalStaff } from "@/lib/auth/rbac";
import {
  bookAppointment,
  rescheduleAppointment,
  updateAppointmentStatus,
  cancelAppointment,
  SlotUnavailableError,
} from "@/lib/services/appointment.service";
import { manualBookingSchema, rescheduleSchema, appointmentStatusSchema } from "@/lib/validation/appointment.schema";

export type ActionState =
  | { error?: string; fieldErrors?: Record<string, string[]>; success?: boolean }
  | undefined;

export async function createManualBookingAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const staff = await requireHospitalStaff();
  const parsed = manualBookingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await bookAppointment({
      hospitalId: staff.hospitalId,
      doctorId: parsed.data.doctorId,
      date: parsed.data.date,
      startTime: parsed.data.startTime,
      patientName: parsed.data.patientName,
      patientMobile: parsed.data.patientMobile,
      patientAge: parsed.data.patientAge,
      patientGender: parsed.data.patientGender,
      notes: parsed.data.notes,
      source: "MANUAL",
    });
  } catch (error) {
    if (error instanceof SlotUnavailableError) return { error: error.message };
    return { error: error instanceof Error ? error.message : "Could not book appointment" };
  }

  revalidatePath("/dashboard/appointments");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function rescheduleAppointmentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const staff = await requireHospitalStaff();
  const parsed = rescheduleSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await rescheduleAppointment(staff.hospitalId, parsed.data.appointmentId, parsed.data.date, parsed.data.startTime);
  } catch (error) {
    if (error instanceof SlotUnavailableError) return { error: error.message };
    return { error: error instanceof Error ? error.message : "Could not reschedule" };
  }

  revalidatePath("/dashboard/appointments");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateAppointmentStatusAction(appointmentId: string, status: string) {
  const staff = await requireHospitalStaff();
  const parsed = appointmentStatusSchema.safeParse({ appointmentId, status });
  if (!parsed.success) throw new Error("Invalid status");

  await updateAppointmentStatus(staff.hospitalId, appointmentId, parsed.data.status, {
    userId: staff.id,
  });
  revalidatePath("/dashboard/appointments");
  revalidatePath("/dashboard");
}

export async function cancelAppointmentAction(appointmentId: string) {
  const staff = await requireHospitalStaff();
  await cancelAppointment(staff.hospitalId, appointmentId, { userId: staff.id });
  revalidatePath("/dashboard/appointments");
  revalidatePath("/dashboard");
}
