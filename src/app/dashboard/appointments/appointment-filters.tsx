"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const RANGES = [
  { value: "today", label: "Today" },
  { value: "tomorrow", label: "Tomorrow" },
  { value: "all", label: "All upcoming & past" },
];

const STATUSES = ["CONFIRMED", "ARRIVED", "COMPLETED", "CANCELLED", "NO_SHOW"];

export function AppointmentFilters({ doctors }: { doctors: { id: string; name: string }[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function setParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    // "all" is a no-op placeholder for doctorId/status (their default IS "all"),
    // but for "range" it's a real, distinct value from the default ("today"),
    // so it must stay in the URL rather than be deleted back to the default.
    if (value && (value !== "all" || key === "range")) params.set(key, value);
    else params.delete(key);
    router.push(`/dashboard/appointments?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Select defaultValue={searchParams.get("range") ?? "today"} onValueChange={(v) => setParam("range", v)}>
        <SelectTrigger className="w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {RANGES.map((r) => (
            <SelectItem key={r.value} value={r.value}>
              {r.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select defaultValue={searchParams.get("doctorId") ?? "all"} onValueChange={(v) => setParam("doctorId", v)}>
        <SelectTrigger className="w-48">
          <SelectValue placeholder="All doctors" />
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

      <Select defaultValue={searchParams.get("status") ?? "all"} onValueChange={(v) => setParam("status", v)}>
        <SelectTrigger className="w-44">
          <SelectValue placeholder="All statuses" />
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

      <Input
        placeholder="Search patient name or mobile"
        defaultValue={searchParams.get("search") ?? ""}
        className="w-64"
        onKeyDown={(e) => {
          if (e.key === "Enter") setParam("search", e.currentTarget.value);
        }}
      />
    </div>
  );
}
