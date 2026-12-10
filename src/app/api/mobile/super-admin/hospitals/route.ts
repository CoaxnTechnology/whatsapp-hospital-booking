import { NextRequest, NextResponse } from "next/server";
import { requireMobileSuperAdmin } from "@/lib/auth/mobile";
import { errorResponse, sanitizeUser } from "@/app/api/mobile/_lib/respond";
import { listHospitalsPaginated, createHospitalWithAdmin } from "@/lib/services/hospital.service";
import { hospitalWithAdminSchema } from "@/lib/validation/hospital.schema";

export async function GET(req: NextRequest) {
  try {
    await requireMobileSuperAdmin(req);
    const sp = req.nextUrl.searchParams;
    const result = await listHospitalsPaginated({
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
    await requireMobileSuperAdmin(req);
    const body = await req.json();
    const parsed = hospitalWithAdminSchema.parse(body);
    const hospital = await createHospitalWithAdmin(parsed);
    return NextResponse.json({ ...hospital, users: hospital.users.map(sanitizeUser) }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
