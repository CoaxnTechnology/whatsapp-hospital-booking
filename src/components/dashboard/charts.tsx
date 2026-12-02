"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

// Shared tooltip styling so every chart on the dashboard reads as one system,
// using the app's own CSS variables (not recharts' defaults) so it tracks
// light/dark mode automatically.
const tooltipProps = {
  contentStyle: {
    backgroundColor: "var(--popover)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-md)",
    color: "var(--popover-foreground)",
    fontSize: 13,
    padding: "6px 10px",
  },
  labelStyle: { color: "var(--muted-foreground)", marginBottom: 2 },
  cursor: { fill: "var(--muted)" },
};

const axisTick = { fill: "var(--muted-foreground)", fontSize: 12 };

/** Single-series daily count trend (appointments per day). */
export function TrendChart({ data }: { data: { label: string; count: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--border)" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={axisTick} />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={axisTick} width={32} />
        <Tooltip {...tooltipProps} />
        <Bar dataKey="count" name="Appointments" fill="var(--primary)" radius={[4, 4, 0, 0]} maxBarSize={28} />
      </BarChart>
    </ResponsiveContainer>
  );
}

// Fixed, reserved status colors — the same family used by ToneBadge/StatCard
// elsewhere in the app, kept identical here for cross-chart consistency.
const STATUS_COLORS: Record<string, string> = {
  Confirmed: "#3b82f6",
  Arrived: "#f59e0b",
  Completed: "#10b981",
  Cancelled: "#f43f5e",
  "No-show": "#64748b",
};

/** Horizontal bar breakdown by status — category + value are both always
 * directly labeled, so identity never depends on color alone. */
export function StatusBreakdownChart({ data }: { data: { status: string; count: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 28, left: 0, bottom: 0 }}>
        <CartesianGrid horizontal={false} stroke="var(--border)" />
        <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} tick={axisTick} />
        <YAxis type="category" dataKey="status" tickLine={false} axisLine={false} width={84} tick={{ fill: "var(--foreground)", fontSize: 12 }} />
        <Tooltip {...tooltipProps} />
        <Bar
          dataKey="count"
          radius={[0, 4, 4, 0]}
          maxBarSize={22}
          label={{ position: "right", fill: "var(--foreground)", fontSize: 12 }}
        >
          {data.map((entry) => (
            <Cell key={entry.status} fill={STATUS_COLORS[entry.status] ?? "var(--primary)"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Horizontal bar leaderboard (e.g. top hospitals by appointment volume). */
export function RankedBarChart({ data }: { data: { name: string; count: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 28, left: 0, bottom: 0 }}>
        <CartesianGrid horizontal={false} stroke="var(--border)" />
        <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} tick={axisTick} />
        <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} width={120} tick={{ fill: "var(--foreground)", fontSize: 12 }} />
        <Tooltip {...tooltipProps} />
        <Bar
          dataKey="count"
          fill="var(--primary)"
          radius={[0, 4, 4, 0]}
          maxBarSize={22}
          label={{ position: "right", fill: "var(--foreground)", fontSize: 12 }}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
