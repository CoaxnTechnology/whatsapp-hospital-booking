"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/rbac";
import {
  createHospitalWithAdmin,
  updateHospital,
  setHospitalStatus,
  startHospitalSubscription,
  renewHospitalSubscription,
  markHospitalSubscriptionExpired,
} from "@/lib/services/hospital.service";
import { hospitalWithAdminSchema, hospitalSchema } from "@/lib/validation/hospital.schema";

export type ActionState =
  | { error?: string; fieldErrors?: Record<string, string[]>; success?: boolean }
  | undefined;

export async function createHospitalAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireSuperAdmin();

  const parsed = hospitalWithAdminSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await createHospitalWithAdmin(parsed.data);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not create hospital" };
  }

  revalidatePath("/super-admin/hospitals");
  revalidatePath("/super-admin");
  return { success: true };
}

export async function updateHospitalAction(id: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireSuperAdmin();

  const parsed = hospitalSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await updateHospital(id, parsed.data);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not update hospital" };
  }

  revalidatePath(`/super-admin/hospitals/${id}`);
  revalidatePath("/super-admin/hospitals");
  return { success: true };
}

export async function setHospitalStatusAction(id: string, status: "ACTIVE" | "SUSPENDED" | "DEACTIVATED") {
  await requireSuperAdmin();
  await setHospitalStatus(id, status);
  revalidatePath("/super-admin/hospitals");
  revalidatePath(`/super-admin/hospitals/${id}`);
}

export async function startHospitalSubscriptionAction(id: string) {
  await requireSuperAdmin();
  await startHospitalSubscription(id);
  revalidatePath("/super-admin/hospitals");
  revalidatePath(`/super-admin/hospitals/${id}`);
}

export async function renewHospitalSubscriptionAction(id: string) {
  await requireSuperAdmin();
  await renewHospitalSubscription(id);
  revalidatePath("/super-admin/hospitals");
  revalidatePath(`/super-admin/hospitals/${id}`);
}

export async function markHospitalSubscriptionExpiredAction(id: string) {
  await requireSuperAdmin();
  await markHospitalSubscriptionExpired(id);
  revalidatePath("/super-admin/hospitals");
  revalidatePath(`/super-admin/hospitals/${id}`);
}
