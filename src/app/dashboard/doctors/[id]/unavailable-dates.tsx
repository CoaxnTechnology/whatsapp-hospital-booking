"use client";

import { useActionState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X } from "lucide-react";
import {
  addUnavailableDateAction,
  removeUnavailableDateAction,
  type ActionState,
} from "@/app/dashboard/doctors/actions";
import type { DoctorUnavailableDate } from "@/generated/prisma/client";

export function UnavailableDates({ doctorId, dates }: { doctorId: string; dates: DoctorUnavailableDate[] }) {
  const action = addUnavailableDateAction.bind(null, doctorId);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, undefined);
  const [removePending, startRemoveTransition] = useTransition();

  return (
    <div className="space-y-3">
      <ul className="space-y-1">
        {dates.map((d) => (
          <li key={d.id} className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
            <span>
              {new Date(d.unavailableDate).toLocaleDateString()} {d.reason && `— ${d.reason}`}
            </span>
            <Button
              variant="ghost"
              size="icon"
              disabled={removePending}
              onClick={() =>
                startRemoveTransition(async () => {
                  await removeUnavailableDateAction(doctorId, d.id);
                  toast.success("Removed");
                })
              }
            >
              <X className="size-4" />
            </Button>
          </li>
        ))}
        {dates.length === 0 && <p className="text-sm text-muted-foreground">No unavailable dates set.</p>}
      </ul>

      <form action={formAction} className="flex flex-wrap items-end gap-2">
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Date</label>
          <Input type="date" name="unavailableDate" required />
        </div>
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Reason (optional)</label>
          <Input name="reason" placeholder="e.g. On leave" />
        </div>
        <Button type="submit" disabled={pending}>
          Add
        </Button>
      </form>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
    </div>
  );
}
