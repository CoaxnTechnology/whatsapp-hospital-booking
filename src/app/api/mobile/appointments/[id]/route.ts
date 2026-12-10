import { NextRequest, NextResponse } from "next/server";
import { requireMobileHospitalStaff } from "@/lib/auth/mobile";
import { errorResponse } from "@/app/api/mobile/_lib/respond";
import { rescheduleAppointment, SlotUnavailableError } from "@/lib/services/appointment.service";
import { rescheduleSchema } from "@/lib/validation/appointment.schema";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const staff = await requireMobileHospitalStaff(req);
    const { id } = await params;
    const body = await req.json();
    const parsed = rescheduleSchema.parse({ ...body, appointmentId: id });

    const appointment = await rescheduleAppointment(staff.hospitalId, parsed.appointmentId, parsed.date, parsed.startTime);
    return NextResponse.json(appointment);
  } catch (error) {
    if (error instanceof SlotUnavailableError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    return errorResponse(error);
  }
}
