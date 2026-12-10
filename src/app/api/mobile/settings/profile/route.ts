import { NextRequest, NextResponse } from "next/server";
import { requireMobileHospitalAdmin } from "@/lib/auth/mobile";
import { errorResponse, sanitizeHospital } from "@/app/api/mobile/_lib/respond";
import { getHospitalById, updateHospital } from "@/lib/services/hospital.service";
import { hospitalSchema } from "@/lib/validation/hospital.schema";

export async function GET(req: NextRequest) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    const hospital = await getHospitalById(admin.hospitalId);
    if (!hospital) return NextResponse.json({ error: "Hospital not found" }, { status: 404 });
    return NextResponse.json(sanitizeHospital(hospital));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    const body = await req.json();
    const parsed = hospitalSchema.parse(body);
    const hospital = await updateHospital(admin.hospitalId, parsed);
    return NextResponse.json(hospital);
  } catch (error) {
    return errorResponse(error);
  }
}
