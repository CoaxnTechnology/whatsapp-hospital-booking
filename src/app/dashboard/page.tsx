import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
    { label: "Total today", value: summary.total },
    { label: "Confirmed", value: summary.confirmed },
    { label: "Arrived", value: summary.arrived },
    { label: "Completed", value: summary.completed },
    { label: "Cancelled", value: summary.cancelled },
    { label: "No-show", value: summary.noShow },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Today&apos;s Appointments</h1>
        <Button render={<Link href="/dashboard/appointments/new">New Appointment</Link>} />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardHeader className="pb-1">
              <CardTitle className="text-xs font-medium text-muted-foreground">{c.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold">{c.value}</p>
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
              <TableCell>{a.startTime}</TableCell>
              <TableCell>{a.patient.name}</TableCell>
              <TableCell>{a.doctor.name}</TableCell>
              <TableCell>{a.source}</TableCell>
              <TableCell>
                <AppointmentStatusBadge status={a.status} />
              </TableCell>
            </TableRow>
          ))}
          {todaysAppointments.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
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
