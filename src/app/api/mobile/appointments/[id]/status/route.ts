import { NextRequest, NextResponse } from "next/server";
import { requireMobileHospitalStaff } from "@/lib/auth/mobile";
import { errorResponse } from "@/app/api/mobile/_lib/respond";
import { updateAppointmentStatus, cancelAppointment } from "@/lib/services/appointment.service";
import { appointmentStatusSchema } from "@/lib/validation/appointment.schema";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const staff = await requireMobileHospitalStaff(req);
    const { id } = await params;
    const body = await req.json();
    const parsed = appointmentStatusSchema.parse({ ...body, appointmentId: id });

    const appointment =
      parsed.status === "CANCELLED"
        ? await cancelAppointment(staff.hospitalId, parsed.appointmentId, { userId: staff.sub })
        : await updateAppointmentStatus(staff.hospitalId, parsed.appointmentId, parsed.status, { userId: staff.sub });

    return NextResponse.json(appointment);
  } catch (error) {
    return errorResponse(error);
  }
}
