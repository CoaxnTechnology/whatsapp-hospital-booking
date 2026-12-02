import { notFound } from "next/navigation";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireHospitalStaff } from "@/lib/auth/rbac";
import { getPatientWithAppointments } from "@/lib/services/patient.service";
import { AppointmentStatusBadge } from "@/components/dashboard/appointment-status-badge";

export default async function PatientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const staff = await requireHospitalStaff();
  const patient = await getPatientWithAppointments(staff.hospitalId, id);
  if (!patient) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{patient.name}</h1>
        <p className="text-sm text-muted-foreground">
          {patient.mobileNumber} {patient.age && `· ${patient.age} yrs`} {patient.gender && `· ${patient.gender}`}
        </p>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Booking ID</TableHead>
            <TableHead>Doctor</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Time</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {patient.appointments.map((a) => (
            <TableRow key={a.id}>
              <TableCell className="font-mono text-xs">{a.bookingReference}</TableCell>
              <TableCell>{a.doctor.name}</TableCell>
              <TableCell>{a.date.toISOString().slice(0, 10)}</TableCell>
              <TableCell>{a.startTime}</TableCell>
              <TableCell>
                <AppointmentStatusBadge status={a.status} />
              </TableCell>
            </TableRow>
          ))}
          {patient.appointments.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                No appointments yet.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
