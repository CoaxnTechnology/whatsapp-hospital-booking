"use client";

import { useActionState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, CheckCircle2, Clock, Loader2, Mail, MapPin, Phone, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { updateHospitalAction, type ActionState } from "@/app/super-admin/actions";
import { hospitalSchema, type HospitalInput } from "@/lib/validation/hospital.schema";
import { objectToFormData } from "@/lib/utils";
import type { Hospital } from "@/generated/prisma/client";

export function EditHospitalForm({ hospital }: { hospital: Hospital }) {
  const action = updateHospitalAction.bind(null, hospital.id);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, undefined);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<HospitalInput>({
    resolver: zodResolver(hospitalSchema),
    mode: "onTouched",
    defaultValues: {
      name: hospital.name,
      address: hospital.address ?? "",
      contactPerson: hospital.contactPerson ?? "",
      email: hospital.email ?? "",
      phone: hospital.phone ?? "",
      timezone: hospital.timezone,
    },
  });

  function onValid(data: HospitalInput) {
    formAction(objectToFormData(data));
  }

  return (
    <form onSubmit={handleSubmit(onValid)} className="space-y-4">
      <FormField
        label="Hospital name"
        icon={<Building2 className="size-4" />}
        error={errors.name?.message}
        {...register("name")}
      />
      <FormField label="Address" icon={<MapPin className="size-4" />} error={errors.address?.message} {...register("address")} />
      <FormField
        label="Contact person"
        icon={<User className="size-4" />}
        error={errors.contactPerson?.message}
        {...register("contactPerson")}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="Email"
          icon={<Mail className="size-4" />}
          type="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <FormField
          label="Phone"
          icon={<Phone className="size-4" />}
          type="tel"
          inputMode="numeric"
          maxLength={10}
          placeholder="9876543210"
          error={errors.phone?.message}
          {...register("phone")}
        />
      </div>
      <FormField
        label="Timezone"
        icon={<Clock className="size-4" />}
        error={errors.timezone?.message}
        {...register("timezone")}
      />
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
