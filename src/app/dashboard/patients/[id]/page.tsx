import { notFound } from "next/navigation";
import { CalendarCheck2, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireHospitalStaff } from "@/lib/auth/rbac";
import { getPatientWithAppointments } from "@/lib/services/patient.service";
import { AppointmentStatusBadge } from "@/components/dashboard/appointment-status-badge";
import { EditPatientForm } from "./edit-patient-form";

export default async function PatientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const staff = await requireHospitalStaff();
  const patient = await getPatientWithAppointments(staff.hospitalId, id);
  if (!patient) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">{patient.name}</h1>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Patient details</CardTitle>
          </CardHeader>
          <CardContent>
            <EditPatientForm patient={patient} />
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-primary/5 to-transparent">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="size-4 text-primary" />
              Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-muted-foreground">
                <CalendarCheck2 className="size-4" />
                Appointments (all time)
              </span>
              <span className="font-medium">{patient.appointments.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Patient since</span>
              <span className="font-medium">
                {new Date(patient.createdAt).toLocaleDateString(undefined, { month: "short", year: "numeric" })}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Appointment history</CardTitle>
        </CardHeader>
        <CardContent>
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
        </CardContent>
      </Card>
    </div>
  );
}
