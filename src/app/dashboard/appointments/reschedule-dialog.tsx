"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { format, parseISO } from "date-fns";
import { CalendarClock, Loader2 } from "lucide-react";

function formatDate(d: string) {
  return format(parseISO(d), "EEE, dd MMM yyyy");
}
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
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
    } else if (state?.error) {
      toast.error(state.error);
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
          <DialogTitle className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary">
              <CalendarClock className="size-4" />
            </span>
            Reschedule appointment
          </DialogTitle>
        </DialogHeader>
        <p className="rounded-md bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
          Currently: <span className="font-medium text-foreground">{currentDate}</span> at{" "}
          <span className="font-medium text-foreground">{currentStartTime}</span>
        </p>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="appointmentId" value={appointmentId} />
          <div className="space-y-1.5">
            <Label>New date</Label>
            <Select value={date} onValueChange={(v) => handleDateChange(v ?? "")}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a new date">
                  {(value: string) => (value ? formatDate(value) : "Select a new date")}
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
            <input type="hidden" name="date" value={date} />
          </div>
          <div className="space-y-1.5">
            <Label>New time</Label>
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
              {pending && <Loader2 className="size-4 animate-spin" />}
              {pending ? "Saving…" : "Confirm reschedule"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
