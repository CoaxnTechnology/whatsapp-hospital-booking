"use server";

import { revalidatePath } from "next/cache";
import { requireHospitalAdmin } from "@/lib/auth/rbac";
import { upsertMessageTemplate, resetMessageTemplate } from "@/lib/services/message-template.service";
import { upsertMessageTemplateSchema } from "@/lib/validation/message-template.schema";

export type ActionState =
  | { error?: string; fieldErrors?: Record<string, string[]>; success?: boolean }
  | undefined;

export async function saveMessageTemplateAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireHospitalAdmin();
  const parsed = upsertMessageTemplateSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  await upsertMessageTemplate(admin.hospitalId, parsed.data.key, parsed.data.body);
  revalidatePath("/dashboard/settings/message-templates");
  return { success: true };
}

export async function resetMessageTemplateAction(key: string) {
  const admin = await requireHospitalAdmin();
  const parsedKey = upsertMessageTemplateSchema.shape.key.parse(key);
  await resetMessageTemplate(admin.hospitalId, parsedKey);
  revalidatePath("/dashboard/settings/message-templates");
}
