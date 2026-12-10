import { NextRequest, NextResponse } from "next/server";
import { requireMobileHospitalStaff, requireMobileHospitalAdmin } from "@/lib/auth/mobile";
import { errorResponse } from "@/app/api/mobile/_lib/respond";
import { listDoctorsPaginated, createDoctor } from "@/lib/services/doctor.service";
import { doctorSchema } from "@/lib/validation/doctor.schema";

export async function GET(req: NextRequest) {
  try {
    const staff = await requireMobileHospitalStaff(req);
    const sp = req.nextUrl.searchParams;
    const result = await listDoctorsPaginated(staff.hospitalId, {
      page: sp.get("page") ? Number(sp.get("page")) : undefined,
      pageSize: sp.get("pageSize") ? Number(sp.get("pageSize")) : undefined,
    });
    return NextResponse.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    const body = await req.json();
    const parsed = doctorSchema.parse(body);
    const doctor = await createDoctor(admin.hospitalId, parsed);
    return NextResponse.json(doctor, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
