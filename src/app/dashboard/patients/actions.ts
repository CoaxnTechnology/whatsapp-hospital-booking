"use server";

import { revalidatePath } from "next/cache";
import { requireHospitalStaff } from "@/lib/auth/rbac";
import { updatePatient } from "@/lib/services/patient.service";
import { patientSchema } from "@/lib/validation/patient.schema";

export type ActionState =
  | { error?: string; fieldErrors?: Record<string, string[]>; success?: boolean }
  | undefined;

export async function updatePatientAction(patientId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const staff = await requireHospitalStaff();
  const parsed = patientSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await updatePatient(staff.hospitalId, patientId, parsed.data);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not update patient" };
  }

  revalidatePath(`/dashboard/patients/${patientId}`);
  revalidatePath("/dashboard/patients");
  return { success: true };
}
