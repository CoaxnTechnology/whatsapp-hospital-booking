"use client";

import { useActionState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Mail, ShieldCheck, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { FormField } from "@/components/ui/form-field";
import { PasswordField } from "@/components/ui/password-field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateHospitalUserAction, type ActionState } from "../actions";
import { hospitalUserSchema, type HospitalUserInput } from "@/lib/validation/user.schema";
import { objectToFormData } from "@/lib/utils";
import type { User as UserModel } from "@/generated/prisma/client";

export function EditUserForm({ user }: { user: UserModel }) {
  const action = updateHospitalUserAction.bind(null, user.id);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, undefined);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<HospitalUserInput>({
    resolver: zodResolver(hospitalUserSchema),
    mode: "onTouched",
    defaultValues: {
      name: user.name,
      email: user.email,
      role: user.role === "HOSPITAL_ADMIN" ? "HOSPITAL_ADMIN" : "RECEPTIONIST",
    },
  });

  function onValid(data: HospitalUserInput) {
    formAction(objectToFormData(data));
  }

  return (
    <form onSubmit={handleSubmit(onValid)} className="space-y-4">
      <FormField label="Name" icon={<User className="size-4" />} error={errors.name?.message} {...register("name")} />
      <FormField
        label="Email"
        icon={<Mail className="size-4" />}
        type="email"
        error={errors.email?.message}
        {...register("email")}
      />
      <PasswordField
        label="New password (leave blank to keep current)"
        error={errors.password?.message}
        {...register("password")}
      />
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
