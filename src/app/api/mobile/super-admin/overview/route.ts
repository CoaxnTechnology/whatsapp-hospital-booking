import { NextRequest, NextResponse } from "next/server";
import { requireMobileSuperAdmin } from "@/lib/auth/mobile";
import { errorResponse } from "@/app/api/mobile/_lib/respond";
import { getPlatformMetrics, getPlatformAppointmentTrend, getTopHospitalsByAppointments } from "@/lib/services/hospital.service";

export async function GET(req: NextRequest) {
  try {
    await requireMobileSuperAdmin(req);
    const [metrics, trend, topHospitals] = await Promise.all([
      getPlatformMetrics(),
      getPlatformAppointmentTrend(14),
      getTopHospitalsByAppointments(5),
    ]);
    return NextResponse.json({ metrics, trend, topHospitals });
  } catch (error) {
    return errorResponse(error);
  }
}
