import { NextRequest, NextResponse } from "next/server";
import { requireMobileSuperAdmin } from "@/lib/auth/mobile";
import { errorResponse } from "@/app/api/mobile/_lib/respond";
import { setHospitalStatus } from "@/lib/services/hospital.service";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const actor = await requireMobileSuperAdmin(req);
    const { id } = await params;
    const { status, reason } = await req.json();
    if (!["ACTIVE", "SUSPENDED", "DEACTIVATED"].includes(status)) {
      return NextResponse.json({ error: "Choose a valid hospital status" }, { status: 400 });
    }
    const cleanReason = typeof reason === "string" ? reason.trim() : "";
    if (cleanReason.length < 3 || cleanReason.length > 500) {
      return NextResponse.json({ error: "Enter a reason between 3 and 500 characters" }, { status: 400 });
    }
    const hospital = await setHospitalStatus(id, status, cleanReason, {
      id: actor.sub,
      name: actor.name,
      email: actor.email,
    });
    return NextResponse.json(hospital);
  } catch (error) {
    return errorResponse(error);
  }
}
