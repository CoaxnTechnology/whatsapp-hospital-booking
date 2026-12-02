import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireHospitalAdmin } from "@/lib/auth/rbac";
import { getDoctorById } from "@/lib/services/doctor.service";
import { EditDoctorForm } from "./edit-doctor-form";
import { ScheduleEditor } from "./schedule-editor";
import { UnavailableDates } from "./unavailable-dates";

export default async function DoctorDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = await requireHospitalAdmin();
  const doctor = await getDoctorById(admin.hospitalId, id);
  if (!doctor) notFound();

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">{doctor.name}</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Doctor details</CardTitle>
        </CardHeader>
        <CardContent>
          <EditDoctorForm doctor={doctor} />
        </CardContent>
      </Card>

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
