import { NextRequest, NextResponse } from "next/server";
import { requireMobileSuperAdmin } from "@/lib/auth/mobile";
import { errorResponse } from "@/app/api/mobile/_lib/respond";
import { recordHospitalPayment } from "@/lib/services/hospital.service";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const actor = await requireMobileSuperAdmin(req);
    const { id } = await params;
    const { notes } = await req.json();
    const cleanNotes = typeof notes === "string" ? notes.trim() : "";
    if (cleanNotes.length < 3 || cleanNotes.length > 500) {
      return NextResponse.json({ error: "Enter a note between 3 and 500 characters" }, { status: 400 });
    }
    const hospital = await recordHospitalPayment(id, { notes: cleanNotes }, {
      id: actor.sub,
      name: actor.name,
      email: actor.email,
    });
    return NextResponse.json(hospital);
  } catch (error) {
    return errorResponse(error);
  }
}
