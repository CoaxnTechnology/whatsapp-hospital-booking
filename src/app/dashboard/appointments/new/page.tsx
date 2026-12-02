import { CalendarCheck, Info, PhoneCall } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireHospitalStaff } from "@/lib/auth/rbac";
import { listActiveDoctors } from "@/lib/services/doctor.service";
import { ManualBookingForm } from "./manual-booking-form";

export default async function NewAppointmentPage() {
  const staff = await requireHospitalStaff();
  const doctors = await listActiveDoctors(staff.hospitalId);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">New Appointment</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <ManualBookingForm
          doctors={doctors.map((d) => ({ id: d.id, name: d.name, specialization: d.specialization }))}
        />

        <Card className="bg-gradient-to-br from-primary/5 to-transparent">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Info className="size-4 text-primary" />
              Booking tips
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p className="flex items-start gap-2">
              <CalendarCheck className="mt-0.5 size-4 shrink-0 text-primary" />
              Only doctors who are currently Active and have a weekly schedule configured show up
              here with available slots.
            </p>
            <p className="flex items-start gap-2">
              <PhoneCall className="mt-0.5 size-4 shrink-0 text-primary" />
              If a patient is new, their name and mobile number create a patient record
              automatically on first booking.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
