"use server";

import { revalidatePath } from "next/cache";
import { requireHospitalAdmin } from "@/lib/auth/rbac";
import { updateHospital, saveHospitalLogo, removeHospitalLogo } from "@/lib/services/hospital.service";
import { connectWhatsappAccount, disconnectWhatsappAccount } from "@/lib/services/whatsapp-account.service";
import { hospitalSchema } from "@/lib/validation/hospital.schema";

export type ActionState =
  | { error?: string; fieldErrors?: Record<string, string[]>; success?: boolean }
  | undefined;

export async function updateHospitalProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireHospitalAdmin();
  const parsed = hospitalSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  await updateHospital(admin.hospitalId, parsed.data);
  revalidatePath("/dashboard/settings");
  return { success: true };
}

export async function connectWhatsappAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireHospitalAdmin();
  const wabaId = String(formData.get("wabaId") ?? "");
  const phoneNumberId = String(formData.get("phoneNumberId") ?? "");
  const businessId = String(formData.get("businessId") ?? "");
  const phoneNumber = String(formData.get("phoneNumber") ?? "");
  const accessToken = String(formData.get("accessToken") ?? "");

  if (!wabaId || !phoneNumberId || !businessId || !phoneNumber || !accessToken) {
    return { error: "All fields are required to connect a WhatsApp number" };
  }

  await connectWhatsappAccount(admin.hospitalId, { wabaId, phoneNumberId, businessId, phoneNumber, accessToken });
  revalidatePath("/dashboard/settings/whatsapp");
  return { success: true };
}

export async function disconnectWhatsappAction() {
  const admin = await requireHospitalAdmin();
  await disconnectWhatsappAccount(admin.hospitalId);
  revalidatePath("/dashboard/settings/whatsapp");
}

export async function uploadHospitalLogoAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireHospitalAdmin();
  const file = formData.get("logo");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Choose an image file to upload" };
  }

  try {
    await saveHospitalLogo(admin.hospitalId, file);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not upload logo" };
  }

  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard", "layout");
  return { success: true };
}

export async function removeHospitalLogoAction() {
  const admin = await requireHospitalAdmin();
  await removeHospitalLogo(admin.hospitalId);
  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard", "layout");
}
