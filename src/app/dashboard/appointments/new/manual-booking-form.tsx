"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { User, Phone, Cake, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FieldError } from "@/components/ui/field-error";
import { FormField } from "@/components/ui/form-field";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format, parseISO } from "date-fns";
import { createManualBookingAction, type ActionState } from "@/app/dashboard/appointments/actions";
import { manualBookingSchema, type ManualBookingInput } from "@/lib/validation/appointment.schema";
import { objectToFormData } from "@/lib/utils";

function formatDate(d: string) {
  return format(parseISO(d), "EEE, dd MMM yyyy");
}

type Doctor = { id: string; name: string; specialization: string };

export function ManualBookingForm({ doctors }: { doctors: Doctor[] }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<ActionState, FormData>(createManualBookingAction, undefined);

  const [dates, setDates] = useState<string[]>([]);
  const [slots, setSlots] = useState<{ startTime: string }[]>([]);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<z.input<typeof manualBookingSchema>, unknown, ManualBookingInput>({
    resolver: zodResolver(manualBookingSchema),
    mode: "onTouched",
    defaultValues: { doctorId: "", date: "", startTime: "" },
  });

  const doctorId = useWatch({ control, name: "doctorId" });
  const date = useWatch({ control, name: "date" });
  const startTime = useWatch({ control, name: "startTime" });

  useEffect(() => {
    if (state?.success) router.push("/dashboard/appointments");
  }, [state, router]);

  // Resetting downstream selections lives in the onValueChange handlers
  // below (synchronous, at the point the selection actually changes) rather
  // than at the top of these effects — these effects only do the one thing
  // an effect should: fetch from an external system and store the result.
  useEffect(() => {
    if (!doctorId) return;
    fetch(`/api/doctors/${doctorId}/available-slots`)
      .then((r) => r.json())
      .then((d) => setDates(d.dates ?? []));
  }, [doctorId]);

  useEffect(() => {
    if (!doctorId || !date) return;
    fetch(`/api/doctors/${doctorId}/available-slots?date=${date}`)
      .then((r) => r.json())
      .then((d) => setSlots(d.slots ?? []));
  }, [doctorId, date]);

  function handleDoctorChange(value: string) {
    setValue("doctorId", value, { shouldValidate: true });
    setDates([]);
    setValue("date", "");
    setSlots([]);
    setValue("startTime", "");
  }

  function handleDateChange(value: string) {
    setValue("date", value, { shouldValidate: true });
    setSlots([]);
    setValue("startTime", "");
  }

  function onValid(data: ManualBookingInput) {
    formAction(objectToFormData(data));
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Booking details</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onValid)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Doctor</Label>
            <Select value={doctorId} onValueChange={(v) => handleDoctorChange(v ?? "")}>
              <SelectTrigger className="w-full" aria-invalid={!!errors.doctorId}>
                {/* Base UI's SelectValue only echoes the raw value unless told how
                    to resolve a label — look it up from `doctors` ourselves. */}
                <SelectValue placeholder="Select a doctor">
                  {(value: string) => {
                    const d = doctors.find((doc) => doc.id === value);
                    return d ? `${d.name} · ${d.specialization}` : "Select a doctor";
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {doctors.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name} · {d.specialization}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError message={errors.doctorId?.message} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Date</Label>
              <Select value={date} onValueChange={(v) => handleDateChange(v ?? "")} disabled={!doctorId}>
                <SelectTrigger className="w-full" aria-invalid={!!errors.date}>
                  <SelectValue placeholder={doctorId ? "Select a date" : "Pick a doctor first"}>
                    {(value: string) => (value ? formatDate(value) : "Select a date")}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {dates.map((d) => (
                    <SelectItem key={d} value={d}>
                      {formatDate(d)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError message={errors.date?.message} />
            </div>
            <div className="space-y-1.5">
              <Label>Time</Label>
              <Select
                value={startTime}
                onValueChange={(v) => setValue("startTime", v ?? "", { shouldValidate: true })}
                disabled={!date}
              >
                <SelectTrigger className="w-full" aria-invalid={!!errors.startTime}>
                  <SelectValue placeholder={date ? "Select a time" : "Pick a date first"} />
                </SelectTrigger>
                <SelectContent>
                  {slots.map((s) => (
                    <SelectItem key={s.startTime} value={s.startTime}>
                      {s.startTime}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError message={errors.startTime?.message} />
            </div>
          </div>

          <FormField
            label="Patient name"
            icon={<User className="size-4" />}
            placeholder="Full name"
            error={errors.patientName?.message ?? state?.fieldErrors?.patientName?.[0]}
            {...register("patientName")}
          />
          <div className="grid grid-cols-[minmax(0,2fr)_minmax(4.5rem,1fr)] gap-3 sm:grid-cols-3 sm:gap-4">
            <FormField
              label="Mobile number"
              icon={<Phone className="size-4" />}
              placeholder="+91…"
              containerClassName="col-span-2"
              error={errors.patientMobile?.message ?? state?.fieldErrors?.patientMobile?.[0]}
              {...register("patientMobile")}
            />
            <FormField
              label="Age"
              icon={<Cake className="size-4" />}
              type="number"
              error={errors.patientAge?.message}
              {...register("patientAge")}
            />
          </div>
          <FormField label="Gender (optional)" {...register("patientGender")} />
          <div className="space-y-1.5">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea id="notes" {...register("notes")} />
          </div>

          {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
          <Button type="submit" disabled={pending || !doctorId || !date || !startTime}>
            {pending && <Loader2 className="size-4 animate-spin" />}
            {pending ? "Booking…" : "Book appointment"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
