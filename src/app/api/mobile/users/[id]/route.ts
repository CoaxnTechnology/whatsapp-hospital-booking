import { NextRequest, NextResponse } from "next/server";
import { requireMobileHospitalAdmin } from "@/lib/auth/mobile";
import { errorResponse, sanitizeUser } from "@/app/api/mobile/_lib/respond";
import { listHospitalUsers, updateHospitalUser } from "@/lib/services/user.service";
import { hospitalUserSchema } from "@/lib/validation/user.schema";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    const { id } = await params;
    const users = await listHospitalUsers(admin.hospitalId);
    const user = users.find((u) => u.id === id);
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
    return NextResponse.json(sanitizeUser(user));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    const { id } = await params;
    const body = await req.json();
    const parsed = hospitalUserSchema.parse(body);
    const user = await updateHospitalUser(admin.hospitalId, id, parsed);
    return NextResponse.json(sanitizeUser(user));
  } catch (error) {
    return errorResponse(error);
  }
}
