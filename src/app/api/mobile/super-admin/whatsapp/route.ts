import { NextRequest, NextResponse } from "next/server";
import { requireMobileSuperAdmin } from "@/lib/auth/mobile";
import { errorResponse } from "@/app/api/mobile/_lib/respond";
import { listWhatsappConnections } from "@/lib/services/hospital.service";

export async function GET(req: NextRequest) {
  try {
    await requireMobileSuperAdmin(req);
    const connections = await listWhatsappConnections();
    return NextResponse.json(connections);
  } catch (error) {
    return errorResponse(error);
  }
}
