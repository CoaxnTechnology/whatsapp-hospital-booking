import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireHospitalStaff } from "@/lib/auth/rbac";
import { listAppointments } from "@/lib/services/appointment.service";
import { listDoctors } from "@/lib/services/doctor.service";
import { AppointmentStatusBadge } from "@/components/dashboard/appointment-status-badge";
import { AppointmentRowActions } from "./appointment-row-actions";
import { AppointmentFilters } from "./appointment-filters";

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) {
  const staff = await requireHospitalStaff();
  const sp = await searchParams;

  const range = sp.range ?? "today";
  let date: string | undefined;
  let dateFrom: string | undefined;
  let dateTo: string | undefined;

  if (range === "today") date = todayKey();
  else if (range === "tomorrow") {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    date = d.toISOString().slice(0, 10);
  } else if (range === "custom") {
    dateFrom = sp.from;
    dateTo = sp.to;
  }
  // range === "all" leaves date/dateFrom/dateTo all undefined

  const [appointments, doctors] = await Promise.all([
    listAppointments(staff.hospitalId, {
      date,
      dateFrom,
      dateTo,
      doctorId: sp.doctorId || undefined,
      status: (sp.status as never) || undefined,
      search: sp.search || undefined,
    }),
    listDoctors(staff.hospitalId),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Appointments</h1>
        <Button render={<Link href="/dashboard/appointments/new">New Appointment</Link>} />
      </div>

      <AppointmentFilters doctors={doctors.map((d) => ({ id: d.id, name: d.name }))} />

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Booking ID</TableHead>
            <TableHead>Patient</TableHead>
            <TableHead>Mobile</TableHead>
            <TableHead>Doctor</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Time</TableHead>
            <TableHead>Source</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {appointments.map((a) => (
            <TableRow key={a.id}>
              <TableCell className="font-mono text-xs">{a.bookingReference}</TableCell>
              <TableCell>{a.patient.name}</TableCell>
              <TableCell>{a.patient.mobileNumber}</TableCell>
              <TableCell>{a.doctor.name}</TableCell>
              <TableCell>{a.date.toISOString().slice(0, 10)}</TableCell>
              <TableCell>{a.startTime}</TableCell>
              <TableCell>{a.source}</TableCell>
              <TableCell>
                <AppointmentStatusBadge status={a.status} />
              </TableCell>
              <TableCell className="text-right">
                <AppointmentRowActions
                  appointmentId={a.id}
                  doctorId={a.doctorId}
                  status={a.status}
                  currentDate={a.date.toISOString().slice(0, 10)}
                  currentStartTime={a.startTime}
                />
              </TableCell>
            </TableRow>
          ))}
          {appointments.length === 0 && (
            <TableRow>
              <TableCell colSpan={9} className="text-center text-muted-foreground">
                No appointments match these filters.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
