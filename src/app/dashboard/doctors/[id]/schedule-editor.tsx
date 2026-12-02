"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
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
        <div key={weekday} className="flex flex-wrap items-center gap-3 rounded-md border p-3">
          <div className="flex w-36 items-center gap-2">
            <Checkbox checked={row.enabled} onCheckedChange={(c) => updateRow(weekday, { enabled: Boolean(c) })} />
            <Label className="font-medium">{WEEKDAYS[weekday]}</Label>
          </div>
          {row.enabled && (
            <>
              <TimeField label="Start" value={row.startTime} onChange={(v) => updateRow(weekday, { startTime: v })} />
              <TimeField label="End" value={row.endTime} onChange={(v) => updateRow(weekday, { endTime: v })} />
              <TimeField label="Break start" value={row.breakStart} onChange={(v) => updateRow(weekday, { breakStart: v })} />
              <TimeField label="Break end" value={row.breakEnd} onChange={(v) => updateRow(weekday, { breakEnd: v })} />
            </>
          )}
        </div>
      ))}
      <Button onClick={save} disabled={pending}>
        {pending ? "Saving…" : "Save schedule"}
      </Button>
    </div>
  );
}

function TimeField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Input type="time" value={value} onChange={(e) => onChange(e.target.value)} className="w-28" />
    </div>
  );
}
