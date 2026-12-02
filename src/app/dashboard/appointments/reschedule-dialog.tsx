"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { rescheduleAppointmentAction, type ActionState } from "./actions";

export function RescheduleDialog({
  open,
  onOpenChange,
  appointmentId,
  doctorId,
  currentDate,
  currentStartTime,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointmentId: string;
  doctorId: string;
  currentDate: string;
  currentStartTime: string;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(rescheduleAppointmentAction, undefined);
  const [dates, setDates] = useState<string[]>([]);
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<{ startTime: string }[]>([]);
  const [startTime, setStartTime] = useState("");

  useEffect(() => {
    if (!open) return;
    fetch(`/api/doctors/${doctorId}/available-slots`)
      .then((r) => r.json())
      .then((d) => setDates(d.dates ?? []));
  }, [open, doctorId]);

  useEffect(() => {
    if (!date) return;
    fetch(`/api/doctors/${doctorId}/available-slots?date=${date}`)
      .then((r) => r.json())
      .then((d) => setSlots(d.slots ?? []));
  }, [doctorId, date]);

  useEffect(() => {
    if (state?.success) {
      toast.success("Appointment rescheduled");
      onOpenChange(false);
    }
  }, [state, onOpenChange]);

  function handleDateChange(value: string) {
    setDate(value);
    setSlots([]);
    setStartTime("");
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reschedule appointment</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Currently: {currentDate} at {currentStartTime}
        </p>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="appointmentId" value={appointmentId} />
          <div className="space-y-2">
            <Select value={date} onValueChange={(v) => handleDateChange(v ?? "")}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a new date" />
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
            <Select value={startTime} onValueChange={(v) => setStartTime(v ?? "")} disabled={!date}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a new time" />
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
          {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
          <DialogFooter>
            <Button type="submit" disabled={pending || !date || !startTime}>
              {pending ? "Saving…" : "Confirm reschedule"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
