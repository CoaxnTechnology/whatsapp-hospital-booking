"use server";

import { revalidatePath } from "next/cache";
import { requireHospitalAdmin } from "@/lib/auth/rbac";
import {
  createDoctor,
  updateDoctor,
  setDoctorStatus,
  replaceDoctorSchedule,
  addUnavailableDate,
  removeUnavailableDate,
} from "@/lib/services/doctor.service";
import { doctorSchema, scheduleEntrySchema, unavailableDateSchema } from "@/lib/validation/doctor.schema";

export type ActionState =
  | { error?: string; fieldErrors?: Record<string, string[]>; success?: boolean }
  | undefined;

export async function createDoctorAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireHospitalAdmin();
  const parsed = doctorSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  await createDoctor(admin.hospitalId, parsed.data);
  revalidatePath("/dashboard/doctors");
  return { success: true };
}

export async function updateDoctorAction(doctorId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireHospitalAdmin();
  const parsed = doctorSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  await updateDoctor(admin.hospitalId, doctorId, parsed.data);
  revalidatePath(`/dashboard/doctors/${doctorId}`);
  revalidatePath("/dashboard/doctors");
  return { success: true };
}

export async function setDoctorStatusAction(doctorId: string, status: "ACTIVE" | "INACTIVE") {
  const admin = await requireHospitalAdmin();
  await setDoctorStatus(admin.hospitalId, doctorId, status);
  revalidatePath("/dashboard/doctors");
  revalidatePath(`/dashboard/doctors/${doctorId}`);
}

export async function saveScheduleAction(doctorId: string, entriesJson: string) {
  const admin = await requireHospitalAdmin();
  const raw = JSON.parse(entriesJson);
  const entries = (Array.isArray(raw) ? raw : []).map((e: unknown) => {
    const parsed = scheduleEntrySchema.safeParse(e);
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid schedule entry");
    return parsed.data;
  });
  await replaceDoctorSchedule(admin.hospitalId, doctorId, entries);
  revalidatePath(`/dashboard/doctors/${doctorId}`);
}

export async function addUnavailableDateAction(doctorId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireHospitalAdmin();
  const parsed = unavailableDateSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  await addUnavailableDate(admin.hospitalId, doctorId, parsed.data);
  revalidatePath(`/dashboard/doctors/${doctorId}`);
  return { success: true };
}

export async function removeUnavailableDateAction(doctorId: string, id: string) {
  const admin = await requireHospitalAdmin();
  await removeUnavailableDate(admin.hospitalId, id);
  revalidatePath(`/dashboard/doctors/${doctorId}`);
}
