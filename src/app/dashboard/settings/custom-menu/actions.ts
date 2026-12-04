"use server";

import { revalidatePath } from "next/cache";
import { requireHospitalAdmin } from "@/lib/auth/rbac";
import {
  createCustomMenuItem,
  updateCustomMenuItem,
  deleteCustomMenuItem,
  CustomMenuItemLimitError,
} from "@/lib/services/custom-menu-item.service";
import { upsertCustomMenuItemSchema } from "@/lib/validation/custom-menu-item.schema";

export type ActionState =
  | { error?: string; fieldErrors?: Record<string, string[]>; success?: boolean }
  | undefined;

export async function createCustomMenuItemAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireHospitalAdmin();
  const parsed = upsertCustomMenuItemSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await createCustomMenuItem(admin.hospitalId, parsed.data);
  } catch (error) {
    if (error instanceof CustomMenuItemLimitError) return { error: error.message };
    throw error;
  }

  revalidatePath("/dashboard/settings/custom-menu");
  return { success: true };
}

export async function updateCustomMenuItemAction(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireHospitalAdmin();
  const parsed = upsertCustomMenuItemSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  await updateCustomMenuItem(admin.hospitalId, id, parsed.data);
  revalidatePath("/dashboard/settings/custom-menu");
  return { success: true };
}

export async function deleteCustomMenuItemAction(id: string) {
  const admin = await requireHospitalAdmin();
  await deleteCustomMenuItem(admin.hospitalId, id);
  revalidatePath("/dashboard/settings/custom-menu");
}
