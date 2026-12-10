import { NextRequest, NextResponse } from "next/server";
import { requireMobileSuperAdmin } from "@/lib/auth/mobile";
import { errorResponse } from "@/app/api/mobile/_lib/respond";
import { markHospitalSubscriptionExpired } from "@/lib/services/hospital.service";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const actor = await requireMobileSuperAdmin(req);
    const { id } = await params;
    const { reason } = await req.json();
    const cleanReason = typeof reason === "string" ? reason.trim() : "";
    if (cleanReason.length < 3 || cleanReason.length > 500) {
      return NextResponse.json({ error: "Enter a reason between 3 and 500 characters" }, { status: 400 });
    }
    const hospital = await markHospitalSubscriptionExpired(id, cleanReason, {
      id: actor.sub,
      name: actor.name,
      email: actor.email,
    });
    return NextResponse.json(hospital);
  } catch (error) {
    return errorResponse(error);
  }
}
