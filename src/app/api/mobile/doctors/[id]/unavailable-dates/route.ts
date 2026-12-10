import { NextRequest, NextResponse } from "next/server";
import { requireMobileHospitalAdmin } from "@/lib/auth/mobile";
import { errorResponse } from "@/app/api/mobile/_lib/respond";
import { addUnavailableDate, removeUnavailableDate } from "@/lib/services/doctor.service";
import { unavailableDateSchema } from "@/lib/validation/doctor.schema";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    const { id } = await params;
    const body = await req.json();
    const parsed = unavailableDateSchema.parse(body);
    const entry = await addUnavailableDate(admin.hospitalId, id, parsed);
    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    const entryId = req.nextUrl.searchParams.get("entryId");
    if (!entryId) return NextResponse.json({ error: "entryId is required" }, { status: 400 });
    await removeUnavailableDate(admin.hospitalId, entryId);
    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}
