"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Clock, IndianRupee, Loader2, Stethoscope, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createDoctorAction, type ActionState } from "@/app/dashboard/doctors/actions";
import { doctorSchema, type DoctorInput } from "@/lib/validation/doctor.schema";
import { objectToFormData } from "@/lib/utils";

export default function NewDoctorPage() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<ActionState, FormData>(createDoctorAction, undefined);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.input<typeof doctorSchema>, unknown, DoctorInput>({
    resolver: zodResolver(doctorSchema),
    mode: "onTouched",
    defaultValues: { consultationDuration: 15 },
  });

  useEffect(() => {
    if (state?.success) router.push("/dashboard/doctors");
  }, [state, router]);

  function onValid(data: DoctorInput) {
    formAction(objectToFormData(data));
  }

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Add Doctor</h1>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Doctor details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onValid)} className="space-y-4">
            <FormField
              label="Name"
              icon={<User className="size-4" />}
              placeholder="Dr. Jane Doe"
              error={errors.name?.message}
              {...register("name")}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Specialization"
                icon={<Stethoscope className="size-4" />}
                placeholder="Cardiology"
                error={errors.specialization?.message}
                {...register("specialization")}
              />
              <FormField
                label="Qualification (optional)"
                placeholder="MBBS, MD"
                error={errors.qualification?.message}
                {...register("qualification")}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                label="Consultation duration (min)"
                icon={<Clock className="size-4" />}
                type="number"
                error={errors.consultationDuration?.message}
                {...register("consultationDuration")}
              />
              <FormField
                label="Fee (optional)"
                icon={<IndianRupee className="size-4" />}
                type="number"
                step="0.01"
                error={errors.fee?.message}
                {...register("fee")}
              />
            </div>
            {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="size-4 animate-spin" />}
              {pending ? "Saving…" : "Add doctor"}
            </Button>
          </form>
        </CardContent>
      </Card>
      <p className="text-sm text-muted-foreground">
        You can set up this doctor&apos;s weekly schedule after creating them.
      </p>
    </div>
  );
}
