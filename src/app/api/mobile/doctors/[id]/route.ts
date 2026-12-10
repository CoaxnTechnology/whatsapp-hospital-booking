import { NextRequest, NextResponse } from "next/server";
import { requireMobileHospitalStaff, requireMobileHospitalAdmin } from "@/lib/auth/mobile";
import { errorResponse } from "@/app/api/mobile/_lib/respond";
import { getDoctorById, updateDoctor } from "@/lib/services/doctor.service";
import { doctorSchema } from "@/lib/validation/doctor.schema";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const staff = await requireMobileHospitalStaff(req);
    const { id } = await params;
    const doctor = await getDoctorById(staff.hospitalId, id);
    if (!doctor) return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    return NextResponse.json(doctor);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    const { id } = await params;
    const body = await req.json();
    const parsed = doctorSchema.parse(body);
    const doctor = await updateDoctor(admin.hospitalId, id, parsed);
    return NextResponse.json(doctor);
  } catch (error) {
    return errorResponse(error);
  }
}
