import { NextRequest, NextResponse } from "next/server";
import { requireMobileHospitalStaff } from "@/lib/auth/mobile";
import { errorResponse } from "@/app/api/mobile/_lib/respond";
import { listPatientsPaginated } from "@/lib/services/patient.service";

export async function GET(req: NextRequest) {
  try {
    const staff = await requireMobileHospitalStaff(req);
    const sp = req.nextUrl.searchParams;
    const result = await listPatientsPaginated(staff.hospitalId, {
      page: sp.get("page") ? Number(sp.get("page")) : undefined,
      pageSize: sp.get("pageSize") ? Number(sp.get("pageSize")) : undefined,
      search: sp.get("search") ?? undefined,
    });
    return NextResponse.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}
