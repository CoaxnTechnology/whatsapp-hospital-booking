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

export function ScheduleEditor({ doctorId, schedules }: { doctorId: string; schedules: DoctorSchedule[] }) {
  const [rows, setRows] = useState<Row[]>(() => buildInitialRows(schedules));
  const [pending, startTransition] = useTransition();

  function updateRow(weekday: number, patch: Partial<Row>) {
    setRows((prev) => prev.map((r, i) => (i === weekday ? { ...r, ...patch } : r)));
  }

  function save() {
    const entries = rows
      .map((r, weekday) => ({ ...r, weekday }))
      .filter((r) => r.enabled)
      .map((r) => ({
        weekday: r.weekday,
        startTime: r.startTime,
        endTime: r.endTime,
        breakStart: r.breakStart || undefined,
        breakEnd: r.breakEnd || undefined,
      }));

    startTransition(async () => {
      await saveScheduleAction(doctorId, JSON.stringify(entries));
      toast.success("Schedule saved");
    });
  }

  return (
    <div className="space-y-3">
      {rows.map((row, weekday) => (
        <div
          key={weekday}
          className={cn(
            "flex flex-wrap items-center gap-3 rounded-lg border p-3 transition-colors",
            row.enabled ? "border-primary/20 bg-primary/[0.03]" : "bg-muted/20",
          )}
        >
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
