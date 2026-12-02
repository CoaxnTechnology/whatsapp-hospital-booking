import { notFound } from "next/navigation";
import { CalendarCheck2, Stethoscope } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ToneBadge, type Tone } from "@/components/dashboard/tone-badge";
import { requireHospitalAdmin } from "@/lib/auth/rbac";
import { getDoctorById } from "@/lib/services/doctor.service";
import { EditDoctorForm } from "./edit-doctor-form";
import { ScheduleEditor } from "./schedule-editor";
import { UnavailableDates } from "./unavailable-dates";

const STATUS_TONE: Record<string, Tone> = {
  ACTIVE: "green",
  INACTIVE: "slate",
};

export default async function DoctorDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = await requireHospitalAdmin();
  const doctor = await getDoctorById(admin.hospitalId, id);
  if (!doctor) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">{doctor.name}</h1>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Doctor details</CardTitle>
          </CardHeader>
          <CardContent>
            <EditDoctorForm doctor={doctor} />
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-primary/5 to-transparent">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Stethoscope className="size-4 text-primary" />
              Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Status</span>
              <ToneBadge tone={STATUS_TONE[doctor.status] ?? "slate"}>{doctor.status}</ToneBadge>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-muted-foreground">
                <CalendarCheck2 className="size-4" />
                Appointments (all time)
              </span>
              <span className="font-medium">{doctor._count.appointments}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Weekly schedule</span>
              <span className="font-medium">{doctor.schedules.length} day(s) set</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Unavailable dates</span>
              <span className="font-medium">{doctor.unavailableDates.length}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Weekly schedule</CardTitle>
        </CardHeader>
        <CardContent>
          <ScheduleEditor doctorId={doctor.id} schedules={doctor.schedules} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Unavailable dates</CardTitle>
        </CardHeader>
        <CardContent>
          <UnavailableDates doctorId={doctor.id} dates={doctor.unavailableDates} />
        </CardContent>
      </Card>
    </div>
  );
}
