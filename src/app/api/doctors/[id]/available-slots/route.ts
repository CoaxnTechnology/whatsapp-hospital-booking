import { NextRequest, NextResponse } from "next/server";
import { requireHospitalStaff } from "@/lib/auth/rbac";
import { getAvailableDates, getAvailableSlots } from "@/lib/services/slot.service";

// Used by both the manual-booking form and the reschedule dialog — the same
// slot logic the WhatsApp conversation engine uses, per PDF §16 ("Manual and
// WhatsApp bookings use the same slot validation logic").
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id: doctorId } = await params;
  const staff = await requireHospitalStaff();

  const date = req.nextUrl.searchParams.get("date");

  if (date) {
    const slots = await getAvailableSlots(staff.hospitalId, doctorId, date);
    return NextResponse.json({ slots });
  }

  const dates = await getAvailableDates(staff.hospitalId, doctorId);
  return NextResponse.json({ dates });
}
