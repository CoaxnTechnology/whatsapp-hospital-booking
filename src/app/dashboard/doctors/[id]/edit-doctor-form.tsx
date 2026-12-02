"use client";

import { useActionState } from "react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { FieldError } from "@/components/ui/field-error";
import { updateDoctorAction, setDoctorStatusAction, type ActionState } from "@/app/dashboard/doctors/actions";
import type { Doctor } from "@/generated/prisma/client";

export function EditDoctorForm({ doctor }: { doctor: Doctor }) {
  const action = updateDoctorAction.bind(null, doctor.id);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, undefined);
  const [statusPending, startStatusTransition] = useTransition();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-md border p-3">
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

      <form action={formAction} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" defaultValue={doctor.name} required />
          <FieldError messages={state?.fieldErrors?.name} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="specialization">Specialization</Label>
          <Input id="specialization" name="specialization" defaultValue={doctor.specialization} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="qualification">Qualification</Label>
          <Input id="qualification" name="qualification" defaultValue={doctor.qualification ?? ""} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="consultationDuration">Consultation duration (min)</Label>
            <Input
              id="consultationDuration"
              name="consultationDuration"
              type="number"
              defaultValue={doctor.consultationDuration}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fee">Fee</Label>
            <Input id="fee" name="fee" type="number" step="0.01" defaultValue={doctor.fee ? doctor.fee.toString() : ""} />
          </div>
        </div>
        {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
        {state?.success && <p className="text-sm text-emerald-600">Saved.</p>}
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save changes"}
        </Button>
      </form>
    </div>
  );
}
