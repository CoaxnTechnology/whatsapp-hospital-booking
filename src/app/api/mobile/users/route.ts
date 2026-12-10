import { NextRequest, NextResponse } from "next/server";
import { requireMobileHospitalAdmin } from "@/lib/auth/mobile";
import { errorResponse, sanitizeUser } from "@/app/api/mobile/_lib/respond";
import { listHospitalUsersPaginated, createHospitalUser } from "@/lib/services/user.service";
import { hospitalUserSchema } from "@/lib/validation/user.schema";

export async function GET(req: NextRequest) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    const sp = req.nextUrl.searchParams;
    const result = await listHospitalUsersPaginated(admin.hospitalId, {
      page: sp.get("page") ? Number(sp.get("page")) : undefined,
      pageSize: sp.get("pageSize") ? Number(sp.get("pageSize")) : undefined,
    });
    return NextResponse.json({ ...result, items: result.items.map(sanitizeUser) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    const body = await req.json();
    const parsed = hospitalUserSchema.parse(body);
    if (!parsed.password) {
      return NextResponse.json({ error: "Password is required for a new user" }, { status: 400 });
    }
    const user = await createHospitalUser(admin.hospitalId, parsed);
    return NextResponse.json(sanitizeUser(user), { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
