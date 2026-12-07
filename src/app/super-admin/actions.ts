"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/rbac";
import {
  createHospitalWithAdmin,
  updateHospital,
  setHospitalStatus,
  recordHospitalPayment,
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

export async function setHospitalStatusAction(
  id: string,
  status: "ACTIVE" | "SUSPENDED" | "DEACTIVATED",
  reason: string,
) {
  const actor = await requireSuperAdmin();
  if (!["ACTIVE", "SUSPENDED", "DEACTIVATED"].includes(status)) throw new Error("Choose a valid hospital status");
  const cleanReason = typeof reason === "string" ? reason.trim() : "";
  if (cleanReason.length < 3 || cleanReason.length > 500) throw new Error("Enter a reason between 3 and 500 characters");
  await setHospitalStatus(id, status, cleanReason, actor);
  revalidatePath("/super-admin/hospitals");
  revalidatePath("/super-admin/whatsapp");
  revalidatePath(`/super-admin/hospitals/${id}`);
}

export async function recordHospitalPaymentAction(id: string, formData: FormData) {
  const actor = await requireSuperAdmin();
  const notes = String(formData.get("notes") ?? "").trim();
  if (notes.length < 3 || notes.length > 500) throw new Error("Enter a note between 3 and 500 characters");

  await recordHospitalPayment(id, { notes }, actor);
  revalidatePath("/super-admin/hospitals");
  revalidatePath("/super-admin/whatsapp");
  revalidatePath(`/super-admin/hospitals/${id}`);
}

export async function markHospitalSubscriptionExpiredAction(id: string, reason: string) {
  const actor = await requireSuperAdmin();
  const cleanReason = typeof reason === "string" ? reason.trim() : "";
  if (cleanReason.length < 3 || cleanReason.length > 500) throw new Error("Enter a reason between 3 and 500 characters");
  await markHospitalSubscriptionExpired(id, cleanReason, actor);
  revalidatePath("/super-admin/hospitals");
  revalidatePath("/super-admin/whatsapp");
  revalidatePath(`/super-admin/hospitals/${id}`);
}
