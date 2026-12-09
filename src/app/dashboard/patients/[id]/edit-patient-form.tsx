"use client";

import { useActionState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { CheckCircle2, Loader2, Phone, User, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { updatePatientAction, type ActionState } from "@/app/dashboard/patients/actions";
import { patientSchema, type PatientInput } from "@/lib/validation/patient.schema";
import { objectToFormData } from "@/lib/utils";
import type { Patient } from "@/generated/prisma/client";

export function EditPatientForm({ patient }: { patient: Patient }) {
  const action = updatePatientAction.bind(null, patient.id);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, undefined);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.input<typeof patientSchema>, unknown, PatientInput>({
    resolver: zodResolver(patientSchema),
    mode: "onTouched",
    defaultValues: {
      name: patient.name,
      mobileNumber: patient.mobileNumber,
      age: patient.age ?? undefined,
      gender: patient.gender ?? "",
    },
  });

  function onValid(data: PatientInput) {
    formAction(objectToFormData(data));
  }

  return (
    <form onSubmit={handleSubmit(onValid)} className="space-y-4">
      <FormField label="Name" icon={<User className="size-4" />} error={errors.name?.message} {...register("name")} />
      <FormField
        label="Mobile number"
        icon={<Phone className="size-4" />}
        error={errors.mobileNumber?.message}
        {...register("mobileNumber")}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Age" type="number" error={errors.age?.message} {...register("age")} />
        <FormField label="Gender" icon={<Users className="size-4" />} error={errors.gender?.message} {...register("gender")} />
      </div>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      {state?.success && (
        <p className="flex items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="size-4" />
          Saved.
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending && <Loader2 className="size-4 animate-spin" />}
        {pending ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
