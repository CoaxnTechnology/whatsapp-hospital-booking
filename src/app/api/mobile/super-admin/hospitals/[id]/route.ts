import { NextRequest, NextResponse } from "next/server";
import { requireMobileSuperAdmin } from "@/lib/auth/mobile";
import { errorResponse, sanitizeHospital } from "@/app/api/mobile/_lib/respond";
import { getHospitalById, updateHospital, listHospitalLifecycleEvents } from "@/lib/services/hospital.service";
import { hospitalSchema } from "@/lib/validation/hospital.schema";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireMobileSuperAdmin(req);
    const { id } = await params;
    const [hospital, events] = await Promise.all([getHospitalById(id), listHospitalLifecycleEvents(id)]);
    if (!hospital) return NextResponse.json({ error: "Hospital not found" }, { status: 404 });
    return NextResponse.json({ hospital: sanitizeHospital(hospital), events });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireMobileSuperAdmin(req);
    const { id } = await params;
    const body = await req.json();
    const parsed = hospitalSchema.parse(body);
    const hospital = await updateHospital(id, parsed);
    return NextResponse.json(hospital);
  } catch (error) {
    return errorResponse(error);
  }
}
