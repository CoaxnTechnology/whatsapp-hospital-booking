"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Building2, CalendarClock, Clock, Info, Loader2, Mail, MapPin, Phone, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { PasswordField } from "@/components/ui/password-field";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createHospitalAction, type ActionState } from "@/app/super-admin/actions";
import { hospitalWithAdminSchema, type HospitalWithAdminInput } from "@/lib/validation/hospital.schema";
import { objectToFormData } from "@/lib/utils";

export default function NewHospitalPage() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<ActionState, FormData>(createHospitalAction, undefined);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.input<typeof hospitalWithAdminSchema>, unknown, HospitalWithAdminInput>({
    resolver: zodResolver(hospitalWithAdminSchema),
    mode: "onTouched",
    defaultValues: { timezone: "Asia/Kolkata", trialDays: 14 },
  });

  useEffect(() => {
    if (state?.success) router.push("/super-admin/hospitals");
  }, [state, router]);

  function onValid(data: HospitalWithAdminInput) {
    formAction(objectToFormData(data));
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Add Hospital</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Hospital details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onValid)} className="space-y-4">
            <FormField
              label="Hospital name"
              icon={<Building2 className="size-4" />}
              error={errors.name?.message}
              {...register("name")}
            />
            <FormField
              label="Address"
              icon={<MapPin className="size-4" />}
              error={errors.address?.message}
              {...register("address")}
            />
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
            <FormField
              label="Trial period (days)"
              icon={<CalendarClock className="size-4" />}
              type="number"
              error={errors.trialDays?.message}
              {...register("trialDays")}
            />

            <div className="space-y-4 border-t pt-4">
              <p className="text-sm font-medium">First Hospital Admin account</p>
              <FormField
                label="Admin name"
                icon={<User className="size-4" />}
                error={errors.adminName?.message}
                {...register("adminName")}
              />
              <FormField
                label="Admin email"
                icon={<Mail className="size-4" />}
                type="email"
                error={errors.adminEmail?.message}
                {...register("adminEmail")}
              />
              <PasswordField
                label="Admin password"
                error={errors.adminPassword?.message}
                {...register("adminPassword")}
              />
            </div>

            {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="size-4 animate-spin" />}
              {pending ? "Creating…" : "Create hospital"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-primary/5 to-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Info className="size-4 text-primary" />
            What gets created
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>This form creates two things at once:</p>
          <ul className="space-y-3">
            <li className="flex items-start gap-2">
              <Building2 className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>
                The hospital itself, starting on the <span className="font-medium text-foreground">Trial</span>{" "}
                subscription and <span className="font-medium text-foreground">Active</span> status.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <User className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>
                Its first <span className="font-medium text-foreground">Hospital Admin</span> login, who can then
                add doctors and staff users themselves.
              </span>
            </li>
          </ul>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
