import Link from "next/link";
import { format, parseISO } from "date-fns";
import {
  CalendarClock,
  CheckCircle2,
  UserCheck,
  XCircle,
  UserX,
  Plus,
  ListChecks,
  CalendarRange,
  Stethoscope,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireHospitalStaff } from "@/lib/auth/rbac";
import { getDashboardSummary, listAppointments, getAppointmentTrend } from "@/lib/services/appointment.service";
import { listActiveDoctors } from "@/lib/services/doctor.service";
import { listPatients } from "@/lib/services/patient.service";
import { AppointmentStatusBadge } from "@/components/dashboard/appointment-status-badge";
import { AutoRefresh } from "@/components/dashboard/auto-refresh";
import { StatCard } from "@/components/dashboard/stat-card";
import { TrendChart, StatusBreakdownChart } from "@/components/dashboard/charts";

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function addDaysKey(key: string, days: number) {
  const d = new Date(`${key}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export default async function DashboardOverviewPage() {
  const staff = await requireHospitalStaff();
  const today = todayKey();
  const weekEnd = addDaysKey(today, 6);

  const [summary, todaysAppointments, thisWeek, activeDoctors, patients, trend] = await Promise.all([
    getDashboardSummary(staff.hospitalId, today),
    listAppointments(staff.hospitalId, { date: today }),
    listAppointments(staff.hospitalId, { dateFrom: today, dateTo: weekEnd }),
    listActiveDoctors(staff.hospitalId),
    listPatients(staff.hospitalId),
    getAppointmentTrend(staff.hospitalId, 14),
  ]);

  const trendChartData = trend.map((t) => ({ label: format(parseISO(t.date), "d MMM"), count: t.count }));
  const statusChartData = [
    { status: "Confirmed", count: summary.confirmed },
    { status: "Arrived", count: summary.arrived },
    { status: "Completed", count: summary.completed },
    { status: "Cancelled", count: summary.cancelled },
    { status: "No-show", count: summary.noShow },
  ];

  const cards = [
    { label: "Total today", value: summary.total, icon: <ListChecks className="size-4.5" />, tone: "primary" as const },
    { label: "This week", value: thisWeek.length, icon: <CalendarRange className="size-4.5" />, tone: "violet" as const },
    { label: "Confirmed", value: summary.confirmed, icon: <CalendarClock className="size-4.5" />, tone: "blue" as const },
    { label: "Arrived", value: summary.arrived, icon: <UserCheck className="size-4.5" />, tone: "amber" as const },
    { label: "Completed", value: summary.completed, icon: <CheckCircle2 className="size-4.5" />, tone: "green" as const },
    { label: "Cancelled", value: summary.cancelled, icon: <XCircle className="size-4.5" />, tone: "rose" as const },
    { label: "No-show", value: summary.noShow, icon: <UserX className="size-4.5" />, tone: "slate" as const },
    { label: "Active doctors", value: activeDoctors.length, icon: <Stethoscope className="size-4.5" />, tone: "cyan" as const },
    { label: "Total patients", value: patients.length, icon: <Users className="size-4.5" />, tone: "green" as const },
  ];

  return (
    <div className="space-y-6">
      <AutoRefresh intervalMs={15000} />
      <div className="flex flex-col gap-3 rounded-xl bg-gradient-to-br from-primary/[0.06] to-transparent px-4 py-4 ring-1 ring-foreground/5 sm:flex-row sm:items-center sm:justify-between sm:px-5 dark:from-primary/[0.12]">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Today&apos;s Appointments</h1>
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
          </p>
        </div>
        <Button className="w-full sm:w-auto" render={<Link href="/dashboard/appointments/new"><Plus className="size-4" />New Appointment</Link>} />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {cards.map((c, i) => (
          <StatCard key={c.label} label={c.label} value={c.value} icon={c.icon} tone={c.tone} index={i} />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Appointments — last 14 days</CardTitle>
          </CardHeader>
          <CardContent>
            <TrendChart data={trendChartData} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Today&apos;s status breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <StatusBreakdownChart data={statusChartData} />
          </CardContent>
        </Card>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Time</TableHead>
            <TableHead>Patient</TableHead>
            <TableHead>Doctor</TableHead>
            <TableHead>Source</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {todaysAppointments.map((a) => (
            <TableRow key={a.id}>
              <TableCell className="font-medium">{a.startTime}</TableCell>
              <TableCell>{a.patient.name}</TableCell>
              <TableCell>{a.doctor.name}</TableCell>
              <TableCell className="text-muted-foreground capitalize">{a.source.toLowerCase()}</TableCell>
              <TableCell>
                <AppointmentStatusBadge status={a.status} />
              </TableCell>
            </TableRow>
          ))}
          {todaysAppointments.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                No appointments today.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <Button variant="outline" render={<Link href="/dashboard/appointments">View all appointments</Link>} />
    </div>
  );
}
