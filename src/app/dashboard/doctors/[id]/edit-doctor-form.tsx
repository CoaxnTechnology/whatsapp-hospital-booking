"use client";

import { useActionState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { toast } from "sonner";
import { CheckCircle2, Clock, IndianRupee, Loader2, Stethoscope, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/components/ui/form-field";
import { updateDoctorAction, setDoctorStatusAction, type ActionState } from "@/app/dashboard/doctors/actions";
import { doctorSchema, type DoctorInput } from "@/lib/validation/doctor.schema";
import { objectToFormData } from "@/lib/utils";
import type { Doctor } from "@/generated/prisma/client";

export function EditDoctorForm({ doctor }: { doctor: Doctor }) {
  const action = updateDoctorAction.bind(null, doctor.id);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, undefined);
  const [statusPending, startStatusTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.input<typeof doctorSchema>, unknown, DoctorInput>({
    resolver: zodResolver(doctorSchema),
    mode: "onTouched",
    defaultValues: {
      name: doctor.name,
      specialization: doctor.specialization,
      qualification: doctor.qualification ?? "",
      consultationDuration: doctor.consultationDuration,
      fee: doctor.fee ? Number(doctor.fee) : undefined,
    },
  });

  function onValid(data: DoctorInput) {
    formAction(objectToFormData(data));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-lg border bg-muted/30 p-3">
        <div>
          <p className="text-sm font-medium">Active</p>
          <p className="text-xs text-muted-foreground">Inactive doctors are hidden from WhatsApp booking and manual booking.</p>
        </div>
        <Switch
          checked={doctor.status === "ACTIVE"}
          disabled={statusPending}
          onCheckedChange={(checked) =>
            startStatusTransition(async () => {
              await setDoctorStatusAction(doctor.id, checked ? "ACTIVE" : "INACTIVE");
              toast.success(checked ? "Doctor activated" : "Doctor deactivated");
            })
          }
        />
      </div>

      <form onSubmit={handleSubmit(onValid)} className="space-y-4">
        <FormField
          label="Name"
          icon={<User className="size-4" />}
          error={errors.name?.message}
          {...register("name")}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Specialization"
            icon={<Stethoscope className="size-4" />}
            error={errors.specialization?.message}
            {...register("specialization")}
          />
          <FormField label="Qualification" error={errors.qualification?.message} {...register("qualification")} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="Consultation duration (min)"
            icon={<Clock className="size-4" />}
            type="number"
            error={errors.consultationDuration?.message}
            {...register("consultationDuration")}
          />
          <FormField
            label="Fee"
            icon={<IndianRupee className="size-4" />}
            type="number"
            step="0.01"
            error={errors.fee?.message}
            {...register("fee")}
          />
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
    </div>
  );
}
