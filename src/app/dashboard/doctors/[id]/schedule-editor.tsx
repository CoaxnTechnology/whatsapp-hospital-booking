"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Clock, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { saveScheduleAction } from "@/app/dashboard/doctors/actions";
import type { DoctorSchedule } from "@/generated/prisma/client";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

type Row = {
  enabled: boolean;
  startTime: string;
  endTime: string;
  breakStart: string;
  breakEnd: string;
};

function buildInitialRows(schedules: DoctorSchedule[]): Row[] {
  return WEEKDAYS.map((_, weekday) => {
    const existing = schedules.find((s) => s.weekday === weekday);
    return {
      enabled: Boolean(existing),
      startTime: existing?.startTime ?? "09:00",
      endTime: existing?.endTime ?? "17:00",
      breakStart: existing?.breakStart ?? "",
      breakEnd: existing?.breakEnd ?? "",
    };
  });
}

function validateRow(row: Row): string | null {
  if (!row.startTime || !row.endTime) return "Start and end time are required";
  if (row.startTime >= row.endTime) return "Start time must be before end time";
  const hasBreakStart = Boolean(row.breakStart);
  const hasBreakEnd = Boolean(row.breakEnd);
  if (hasBreakStart !== hasBreakEnd) return "Enter both break start and end, or leave both blank";
  if (hasBreakStart && hasBreakEnd) {
    if (row.breakStart >= row.breakEnd) return "Break start must be before break end";
    if (row.breakStart < row.startTime || row.breakEnd > row.endTime) return "Break must be within working hours";
  }
  return null;
}

export function ScheduleEditor({ doctorId, schedules }: { doctorId: string; schedules: DoctorSchedule[] }) {
  const [rows, setRows] = useState<Row[]>(() => buildInitialRows(schedules));
  const [rowErrors, setRowErrors] = useState<Record<number, string>>({});
  const [pending, startTransition] = useTransition();

  function updateRow(weekday: number, patch: Partial<Row>) {
    setRows((prev) => prev.map((r, i) => (i === weekday ? { ...r, ...patch } : r)));
    setRowErrors((prev) => {
      if (!(weekday in prev)) return prev;
      const next = { ...prev };
      delete next[weekday];
      return next;
    });
  }

  function save() {
    const enabled = rows.map((r, weekday) => ({ ...r, weekday })).filter((r) => r.enabled);

    const errors: Record<number, string> = {};
    for (const r of enabled) {
      const err = validateRow(r);
      if (err) errors[r.weekday] = err;
    }
    setRowErrors(errors);
    if (Object.keys(errors).length > 0) {
      toast.error("Fix the highlighted schedule rows");
      return;
    }

    const entries = enabled.map((r) => ({
      weekday: r.weekday,
      startTime: r.startTime,
      endTime: r.endTime,
      breakStart: r.breakStart || undefined,
      breakEnd: r.breakEnd || undefined,
    }));

    startTransition(async () => {
      try {
        await saveScheduleAction(doctorId, JSON.stringify(entries));
        toast.success("Schedule saved");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not save schedule");
      }
    });
  }

  return (
    <div className="space-y-3">
      {rows.map((row, weekday) => (
        <div
          key={weekday}
          className={cn(
            "flex flex-col gap-2 rounded-lg border p-3 transition-colors",
            row.enabled ? "border-primary/20 bg-primary/[0.03]" : "bg-muted/20",
            rowErrors[weekday] && "border-destructive/50",
          )}
        >
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex w-28 shrink-0 items-center gap-2 sm:w-36">
              <Checkbox checked={row.enabled} onCheckedChange={(c) => updateRow(weekday, { enabled: Boolean(c) })} />
              <Label className="font-medium">{WEEKDAYS[weekday]}</Label>
            </div>
            {row.enabled ? (
              <div className="flex flex-wrap items-center gap-3">
                <TimeField label="Start" value={row.startTime} onChange={(v) => updateRow(weekday, { startTime: v })} />
                <TimeField label="End" value={row.endTime} onChange={(v) => updateRow(weekday, { endTime: v })} />
                <span className="mx-1 hidden h-6 w-px bg-border sm:block" />
                <TimeField label="Break start" value={row.breakStart} onChange={(v) => updateRow(weekday, { breakStart: v })} />
                <TimeField label="Break end" value={row.breakEnd} onChange={(v) => updateRow(weekday, { breakEnd: v })} />
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Not available</p>
            )}
          </div>
          {rowErrors[weekday] && <p className="text-sm text-destructive">{rowErrors[weekday]}</p>}
        </div>
      ))}
      <Button onClick={save} disabled={pending}>
        {pending && <Loader2 className="size-4 animate-spin" />}
        {pending ? "Saving…" : "Save schedule"}
      </Button>
    </div>
  );
}

function TimeField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-1.5 text-sm">
      <Clock className="size-3.5 text-muted-foreground" />
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Input type="time" value={value} onChange={(e) => onChange(e.target.value)} className="h-8 w-28" />
    </div>
  );
}
