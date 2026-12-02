"use server";

import { revalidatePath } from "next/cache";
import { requireHospitalAdmin } from "@/lib/auth/rbac";
import { createHospitalUser, updateHospitalUser, setHospitalUserStatus } from "@/lib/services/user.service";
import { hospitalUserSchema } from "@/lib/validation/user.schema";

export type ActionState =
  | { error?: string; fieldErrors?: Record<string, string[]>; success?: boolean }
  | undefined;

export async function createHospitalUserAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireHospitalAdmin();
  const parsed = hospitalUserSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  if (!parsed.data.password) {
    return { error: "Password is required for a new user", fieldErrors: { password: ["Password is required for a new user"] } };
  }

  try {
    await createHospitalUser(admin.hospitalId, parsed.data);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not create user" };
  }

  revalidatePath("/dashboard/users");
  return { success: true };
}

export async function updateHospitalUserAction(userId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireHospitalAdmin();
  const parsed = hospitalUserSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await updateHospitalUser(admin.hospitalId, userId, parsed.data);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not update user" };
  }

  revalidatePath("/dashboard/users");
  revalidatePath(`/dashboard/users/${userId}`);
  return { success: true };
}

export async function setHospitalUserStatusAction(userId: string, status: "ACTIVE" | "INACTIVE") {
  const admin = await requireHospitalAdmin();
  await setHospitalUserStatus(admin.hospitalId, userId, status);
  revalidatePath("/dashboard/users");
}
