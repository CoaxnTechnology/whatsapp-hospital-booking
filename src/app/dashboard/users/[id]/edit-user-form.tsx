"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/ui/field-error";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateHospitalUserAction, type ActionState } from "../actions";
import type { User } from "@/generated/prisma/client";

export function EditUserForm({ user }: { user: User }) {
  const action = updateHospitalUserAction.bind(null, user.id);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, undefined);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" defaultValue={user.name} required />
        <FieldError messages={state?.fieldErrors?.name} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" defaultValue={user.email} required />
        <FieldError messages={state?.fieldErrors?.email} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">New password (leave blank to keep current)</Label>
        <Input id="password" name="password" type="password" />
        <FieldError messages={state?.fieldErrors?.password} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="role">Role</Label>
        <Select name="role" defaultValue={user.role === "HOSPITAL_ADMIN" ? "HOSPITAL_ADMIN" : "RECEPTIONIST"}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="RECEPTIONIST">Receptionist</SelectItem>
            <SelectItem value="HOSPITAL_ADMIN">Hospital Admin</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      {state?.success && <p className="text-sm text-emerald-600">Saved.</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
