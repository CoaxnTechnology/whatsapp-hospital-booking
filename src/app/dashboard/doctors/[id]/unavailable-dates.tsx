"use client";

import { useActionState, useEffect, useTransition } from "react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarOff, Loader2, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import {
  addUnavailableDateAction,
  removeUnavailableDateAction,
  type ActionState,
} from "@/app/dashboard/doctors/actions";
import { unavailableDateSchema, type UnavailableDateInput } from "@/lib/validation/doctor.schema";
import { objectToFormData } from "@/lib/utils";
import type { DoctorUnavailableDate } from "@/generated/prisma/client";

export function UnavailableDates({ doctorId, dates }: { doctorId: string; dates: DoctorUnavailableDate[] }) {
  const action = addUnavailableDateAction.bind(null, doctorId);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, undefined);
  const [removePending, startRemoveTransition] = useTransition();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UnavailableDateInput>({ resolver: zodResolver(unavailableDateSchema), mode: "onTouched" });

  useEffect(() => {
    if (state?.success) reset();
  }, [state, reset]);

  function onValid(data: UnavailableDateInput) {
    formAction(objectToFormData(data));
  }

  return (
    <div className="space-y-3">
      <ul className="space-y-1.5">
        {dates.map((d) => (
          <li
            key={d.id}
            className="flex items-center justify-between rounded-lg border bg-muted/20 px-3 py-2 text-sm"
          >
            <span className="flex items-center gap-2">
              <CalendarOff className="size-3.5 text-muted-foreground" />
              {new Date(d.unavailableDate).toLocaleDateString()}
              {d.reason && <span className="text-muted-foreground">— {d.reason}</span>}
            </span>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Remove unavailable date"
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

      <form onSubmit={handleSubmit(onValid)} className="flex flex-wrap items-end gap-2">
        <FormField
          label="Date"
          type="date"
          error={errors.unavailableDate?.message}
          containerClassName="w-40"
          {...register("unavailableDate")}
        />
        <FormField
          label="Reason (optional)"
          placeholder="e.g. On leave"
          containerClassName="min-w-48 flex-1"
          {...register("reason")}
        />
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
          Add
        </Button>
      </form>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
    </div>
  );
}
