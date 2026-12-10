import { NextRequest, NextResponse } from "next/server";
import { requireMobileHospitalAdmin } from "@/lib/auth/mobile";
import { errorResponse } from "@/app/api/mobile/_lib/respond";
import { replaceDoctorSchedule } from "@/lib/services/doctor.service";
import { scheduleEntrySchema } from "@/lib/validation/doctor.schema";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    const { id } = await params;
    const body = await req.json();
    const entries = (Array.isArray(body) ? body : []).map((e: unknown) => scheduleEntrySchema.parse(e));
    await replaceDoctorSchedule(admin.hospitalId, id, entries);
    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}
