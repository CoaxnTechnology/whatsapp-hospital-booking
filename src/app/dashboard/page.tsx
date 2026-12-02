import Link from "next/link";
import { CalendarClock, CheckCircle2, UserCheck, XCircle, UserX, Plus, ListChecks } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireHospitalStaff } from "@/lib/auth/rbac";
import { getDashboardSummary, listAppointments } from "@/lib/services/appointment.service";
import { AppointmentStatusBadge } from "@/components/dashboard/appointment-status-badge";

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export default async function DashboardOverviewPage() {
  const staff = await requireHospitalStaff();
  const today = todayKey();

  const [summary, todaysAppointments] = await Promise.all([
    getDashboardSummary(staff.hospitalId, today),
    listAppointments(staff.hospitalId, { date: today }),
  ]);

  const cards = [
    { label: "Total today", value: summary.total, icon: ListChecks, tone: "text-primary bg-primary/10" },
    { label: "Confirmed", value: summary.confirmed, icon: CalendarClock, tone: "text-blue-600 bg-blue-500/10 dark:text-blue-400" },
    { label: "Arrived", value: summary.arrived, icon: UserCheck, tone: "text-amber-600 bg-amber-500/10 dark:text-amber-400" },
    { label: "Completed", value: summary.completed, icon: CheckCircle2, tone: "text-emerald-600 bg-emerald-500/10 dark:text-emerald-400" },
    { label: "Cancelled", value: summary.cancelled, icon: XCircle, tone: "text-rose-600 bg-rose-500/10 dark:text-rose-400" },
    { label: "No-show", value: summary.noShow, icon: UserX, tone: "text-slate-600 bg-slate-500/10 dark:text-slate-400" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Today&apos;s Appointments</h1>
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
          </p>
        </div>
        <Button render={<Link href="/dashboard/appointments/new"><Plus className="size-4" />New Appointment</Link>} />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((c) => (
          <Card key={c.label} className="gap-2 py-4">
            <CardContent className="flex items-center gap-3 px-4">
              <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${c.tone}`}>
                <c.icon className="size-4.5" />
              </span>
              <div>
                <p className="text-2xl font-semibold tabular-nums">{c.value}</p>
                <p className="text-xs text-muted-foreground">{c.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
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
