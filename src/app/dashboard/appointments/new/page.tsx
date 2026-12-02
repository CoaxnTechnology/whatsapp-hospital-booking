import { requireHospitalStaff } from "@/lib/auth/rbac";
import { listActiveDoctors } from "@/lib/services/doctor.service";
import { ManualBookingForm } from "./manual-booking-form";

export default async function NewAppointmentPage() {
  const staff = await requireHospitalStaff();
  const doctors = await listActiveDoctors(staff.hospitalId);

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">New Appointment</h1>
      <ManualBookingForm doctors={doctors.map((d) => ({ id: d.id, name: d.name, specialization: d.specialization }))} />
    </div>
  );
}
