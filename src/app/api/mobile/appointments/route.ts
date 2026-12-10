import { NextRequest, NextResponse } from "next/server";
import { requireMobileHospitalStaff } from "@/lib/auth/mobile";
import { errorResponse } from "@/app/api/mobile/_lib/respond";
import { bookAppointment, listAppointmentsPaginated, SlotUnavailableError } from "@/lib/services/appointment.service";
import { manualBookingSchema } from "@/lib/validation/appointment.schema";
import type { AppointmentStatus } from "@/generated/prisma/enums";

export async function GET(req: NextRequest) {
  try {
    const staff = await requireMobileHospitalStaff(req);
    const sp = req.nextUrl.searchParams;
    const result = await listAppointmentsPaginated(
      staff.hospitalId,
      {
        date: sp.get("date") ?? undefined,
        dateFrom: sp.get("dateFrom") ?? undefined,
        dateTo: sp.get("dateTo") ?? undefined,
        doctorId: sp.get("doctorId") ?? undefined,
        status: (sp.get("status") as AppointmentStatus | null) ?? undefined,
        search: sp.get("search") ?? undefined,
      },
      { page: sp.get("page") ? Number(sp.get("page")) : undefined, pageSize: sp.get("pageSize") ? Number(sp.get("pageSize")) : undefined },
    );
    return NextResponse.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const staff = await requireMobileHospitalStaff(req);
    const body = await req.json();
    const parsed = manualBookingSchema.parse(body);

    const result = await bookAppointment({
      hospitalId: staff.hospitalId,
      doctorId: parsed.doctorId,
      date: parsed.date,
      startTime: parsed.startTime,
      patientName: parsed.patientName,
      patientMobile: parsed.patientMobile,
      patientAge: parsed.patientAge,
      patientGender: parsed.patientGender,
      notes: parsed.notes,
      source: "MANUAL",
    });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof SlotUnavailableError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    return errorResponse(error);
  }
}
