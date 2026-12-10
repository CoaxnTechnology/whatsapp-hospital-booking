import { NextRequest, NextResponse } from "next/server";
import { requireMobileHospitalStaff } from "@/lib/auth/mobile";
import { errorResponse } from "@/app/api/mobile/_lib/respond";
import { getAvailableDates, getAvailableSlots } from "@/lib/services/slot.service";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const staff = await requireMobileHospitalStaff(req);
    const { id: doctorId } = await params;
    const date = req.nextUrl.searchParams.get("date");

    if (date) {
      const slots = await getAvailableSlots(staff.hospitalId, doctorId, date);
      return NextResponse.json({ slots });
    }

    const dates = await getAvailableDates(staff.hospitalId, doctorId);
    return NextResponse.json({ dates });
  } catch (error) {
    return errorResponse(error);
  }
}
