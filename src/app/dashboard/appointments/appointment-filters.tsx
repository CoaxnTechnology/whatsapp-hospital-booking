"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CalendarIcon, Search } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STATUSES = ["CONFIRMED", "ARRIVED", "COMPLETED", "CANCELLED", "NO_SHOW"];

function toKey(d: Date) {
  return d.toISOString().slice(0, 10);
}

function formatLabel(d: string) {
  return new Date(`${d}T00:00:00.000Z`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function AppointmentFilters({ doctors }: { doctors: { id: string; name: string }[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  const range = searchParams.get("range") ?? "last7";
  const from = searchParams.get("from") ?? undefined;
  const to = searchParams.get("to") ?? undefined;

  function navigate(next: Record<string, string | undefined>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(next)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    router.push(`/dashboard/appointments?${params.toString()}`);
  }

  function setSimpleRange(value: string) {
    navigate({ range: value, from: undefined, to: undefined });
    setOpen(false);
  }

  function setCustomRange(dateFrom: string, dateTo: string) {
    navigate({ range: "custom", from: dateFrom, to: dateTo });
  }

  function setParam(key: string, value: string | null) {
    navigate({ [key]: value && value !== "all" ? value : undefined });
  }

  const quickRanges = useMemo(() => {
    const today = new Date();
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    return [
      { label: "Today", onClick: () => setSimpleRange("today") },
      { label: "Tomorrow", onClick: () => setSimpleRange("tomorrow") },
      { label: "Last 7 days", onClick: () => setSimpleRange("last7") },
      { label: "This month", onClick: () => setCustomRange(toKey(monthStart), toKey(monthEnd)) },
      { label: "All time", onClick: () => setSimpleRange("all") },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rangeLabel =
    range === "today"
      ? "Today"
      : range === "tomorrow"
        ? "Tomorrow"
        : range === "last7"
          ? "Last 7 days"
          : range === "all"
            ? "All time"
            : from && to
              ? from === to
                ? formatLabel(from)
                : `${formatLabel(from)} – ${formatLabel(to)}`
              : "Pick a date range";

  const selectedRange: DateRange | undefined =
    range === "custom" && from
      ? { from: new Date(`${from}T00:00:00.000Z`), to: to ? new Date(`${to}T00:00:00.000Z`) : undefined }
      : undefined;

  return (
    <div className="grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button variant="outline" className="w-full justify-start gap-2 font-normal sm:w-56">
              <CalendarIcon className="size-4 text-muted-foreground" />
              {rangeLabel}
            </Button>
          }
        />
        <PopoverContent align="start" className="w-auto p-0">
          <div className="flex">
            <div className="flex flex-col gap-0.5 border-r p-2">
              {quickRanges.map((q) => (
                <button
                  key={q.label}
                  onClick={q.onClick}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-left text-sm whitespace-nowrap transition-colors hover:bg-accent",
                    (q.label === "Today" && range === "today") ||
                      (q.label === "Tomorrow" && range === "tomorrow") ||
                      (q.label === "Last 7 days" && range === "last7") ||
                      (q.label === "All time" && range === "all")
                      ? "bg-accent font-medium text-accent-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  {q.label}
                </button>
              ))}
            </div>
            <Calendar
              mode="range"
              numberOfMonths={1}
              selected={selectedRange}
              defaultMonth={selectedRange?.from}
              onSelect={(value) => {
                if (value?.from) {
                  const dateFrom = toKey(value.from);
                  const dateTo = toKey(value.to ?? value.from);
                  setCustomRange(dateFrom, dateTo);
                  if (value.to) setOpen(false);
                }
              }}
            />
          </div>
        </PopoverContent>
      </Popover>

      <Select value={searchParams.get("doctorId") ?? "all"} onValueChange={(v) => setParam("doctorId", v)}>
        <SelectTrigger className="w-full sm:w-48">
          {/* Base UI's SelectValue only shows the raw `value` unless told how to
              resolve a label (it doesn't look up SelectItem children on a fresh,
              not-yet-opened page load) — resolve it ourselves from `doctors`. */}
          <SelectValue placeholder="All doctors">
            {(value: string) => (value === "all" ? "All doctors" : (doctors.find((d) => d.id === value)?.name ?? "All doctors"))}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All doctors</SelectItem>
          {doctors.map((d) => (
            <SelectItem key={d.id} value={d.id}>
              {d.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={searchParams.get("status") ?? "all"} onValueChange={(v) => setParam("status", v)}>
        <SelectTrigger className="w-full sm:w-44">
          <SelectValue placeholder="All statuses">
            {(value: string) => (value === "all" ? "All statuses" : value.replace("_", " "))}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          {STATUSES.map((s) => (
            <SelectItem key={s} value={s}>
              {s.replace("_", " ")}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="relative w-full sm:w-64">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search patient name or mobile"
          defaultValue={searchParams.get("search") ?? ""}
          className="pl-8"
          onKeyDown={(e) => {
            if (e.key === "Enter") setParam("search", e.currentTarget.value);
          }}
        />
      </div>
    </div>
  );
}
