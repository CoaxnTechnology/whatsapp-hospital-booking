"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FieldError } from "@/components/ui/field-error";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createManualBookingAction, type ActionState } from "@/app/dashboard/appointments/actions";

type Doctor = { id: string; name: string; specialization: string };

export function ManualBookingForm({ doctors }: { doctors: Doctor[] }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<ActionState, FormData>(createManualBookingAction, undefined);

  const [doctorId, setDoctorId] = useState("");
  const [dates, setDates] = useState<string[]>([]);
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<{ startTime: string }[]>([]);
  const [startTime, setStartTime] = useState("");

  useEffect(() => {
    if (state?.success) router.push("/dashboard/appointments");
  }, [state, router]);

  // Resetting the downstream selections lives in the onValueChange handlers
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
    setDoctorId(value);
    setDates([]);
    setDate("");
    setSlots([]);
    setStartTime("");
  }

  function handleDateChange(value: string) {
    setDate(value);
    setSlots([]);
    setStartTime("");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Booking details</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label>Doctor</Label>
            <Select value={doctorId} onValueChange={(v) => handleDoctorChange(v ?? "")}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a doctor" />
              </SelectTrigger>
              <SelectContent>
                {doctors.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name} · {d.specialization}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <input type="hidden" name="doctorId" value={doctorId} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Date</Label>
              <Select value={date} onValueChange={(v) => handleDateChange(v ?? "")} disabled={!doctorId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={doctorId ? "Select a date" : "Pick a doctor first"} />
                </SelectTrigger>
                <SelectContent>
                  {dates.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <input type="hidden" name="date" value={date} />
            </div>
            <div className="space-y-2">
              <Label>Time</Label>
              <Select value={startTime} onValueChange={(v) => setStartTime(v ?? "")} disabled={!date}>
                <SelectTrigger className="w-full">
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
              <input type="hidden" name="startTime" value={startTime} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="patientName">Patient name</Label>
            <Input id="patientName" name="patientName" required />
            <FieldError messages={state?.fieldErrors?.patientName} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2 space-y-2">
              <Label htmlFor="patientMobile">Mobile number</Label>
              <Input id="patientMobile" name="patientMobile" required />
              <FieldError messages={state?.fieldErrors?.patientMobile} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="patientAge">Age</Label>
              <Input id="patientAge" name="patientAge" type="number" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="patientGender">Gender (optional)</Label>
            <Input id="patientGender" name="patientGender" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea id="notes" name="notes" />
          </div>

          {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
          <Button type="submit" disabled={pending || !doctorId || !date || !startTime}>
            {pending ? "Booking…" : "Book appointment"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
