"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/ui/field-error";
import { updateHospitalAction, type ActionState } from "@/app/super-admin/actions";
import type { Hospital } from "@/generated/prisma/client";

export function EditHospitalForm({ hospital }: { hospital: Hospital }) {
  const action = updateHospitalAction.bind(null, hospital.id);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, undefined);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Hospital name</Label>
        <Input id="name" name="name" defaultValue={hospital.name} required />
        <FieldError messages={state?.fieldErrors?.name} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="address">Address</Label>
        <Input id="address" name="address" defaultValue={hospital.address ?? ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="contactPerson">Contact person</Label>
        <Input id="contactPerson" name="contactPerson" defaultValue={hospital.contactPerson ?? ""} />
        <FieldError messages={state?.fieldErrors?.contactPerson} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" defaultValue={hospital.email ?? ""} />
          <FieldError messages={state?.fieldErrors?.email} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" defaultValue={hospital.phone ?? ""} />
          <FieldError messages={state?.fieldErrors?.phone} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="timezone">Timezone</Label>
        <Input id="timezone" name="timezone" defaultValue={hospital.timezone} required />
      </div>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      {state?.success && <p className="text-sm text-emerald-600">Saved.</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
