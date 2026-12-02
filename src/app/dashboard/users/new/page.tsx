"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Loader2, Mail, ShieldCheck, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { FormField } from "@/components/ui/form-field";
import { PasswordField } from "@/components/ui/password-field";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createHospitalUserAction, type ActionState } from "../actions";
import { hospitalUserSchema, type HospitalUserInput } from "@/lib/validation/user.schema";
import { objectToFormData } from "@/lib/utils";

export default function NewHospitalUserPage() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<ActionState, FormData>(createHospitalUserAction, undefined);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<HospitalUserInput>({
    resolver: zodResolver(hospitalUserSchema),
    mode: "onTouched",
    defaultValues: { role: "RECEPTIONIST" },
  });

  const selectedRole = useWatch({ control, name: "role" }) ?? "RECEPTIONIST";

  useEffect(() => {
    if (state?.success) router.push("/dashboard/users");
  }, [state, router]);

  function onValid(data: HospitalUserInput) {
    formAction(objectToFormData(data));
  }

  const permissions =
    selectedRole === "HOSPITAL_ADMIN"
      ? [
          "Everything a Receptionist can do",
          "Manage doctors, schedules & unavailable dates",
          "Edit hospital profile & WhatsApp connection",
          "Create and manage staff user accounts",
        ]
      : [
          "View and manage appointments",
          "Book, reschedule & cancel appointments",
          "Mark Arrived / Completed / No-show",
          "No access to doctors, settings, or staff users",
        ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Add Staff User</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onValid)} className="space-y-4">
            <FormField
              label="Name"
              icon={<User className="size-4" />}
              error={errors.name?.message}
              {...register("name")}
            />
            <FormField
              label="Email"
              icon={<Mail className="size-4" />}
              type="email"
              error={errors.email?.message}
              {...register("email")}
            />
            <PasswordField label="Password" error={errors.password?.message} {...register("password")} />
            <div className="space-y-1.5">
              <Label>Role</Label>
              <Controller
                control={control}
                name="role"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={(v) => field.onChange(v ?? "RECEPTIONIST")}>
                    <SelectTrigger className="w-full">
                      <ShieldCheck className="size-4 text-muted-foreground" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="RECEPTIONIST">Receptionist</SelectItem>
                      <SelectItem value="HOSPITAL_ADMIN">Hospital Admin</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="size-4 animate-spin" />}
              {pending ? "Creating…" : "Create user"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-primary/5 to-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="size-4 text-primary" />
            {selectedRole === "HOSPITAL_ADMIN" ? "Hospital Admin" : "Receptionist"} can do
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2.5 text-sm text-muted-foreground">
            {permissions.map((p) => (
              <li key={p} className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                {p}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
