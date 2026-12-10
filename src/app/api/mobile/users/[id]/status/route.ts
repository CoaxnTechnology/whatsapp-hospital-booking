import { NextRequest, NextResponse } from "next/server";
import { requireMobileHospitalAdmin } from "@/lib/auth/mobile";
import { errorResponse } from "@/app/api/mobile/_lib/respond";
import { setHospitalUserStatus } from "@/lib/services/user.service";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    const { id } = await params;
    const { status } = await req.json();
    if (status !== "ACTIVE" && status !== "INACTIVE") {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }
    await setHospitalUserStatus(admin.hospitalId, id, status);
    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}
