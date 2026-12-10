import { NextRequest, NextResponse } from "next/server";
import { requireMobileHospitalStaff } from "@/lib/auth/mobile";
import { errorResponse } from "@/app/api/mobile/_lib/respond";
import { getPatientWithAppointments, updatePatient } from "@/lib/services/patient.service";
import { patientSchema } from "@/lib/validation/patient.schema";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const staff = await requireMobileHospitalStaff(req);
    const { id } = await params;
    const patient = await getPatientWithAppointments(staff.hospitalId, id);
    if (!patient) return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    return NextResponse.json(patient);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const staff = await requireMobileHospitalStaff(req);
    const { id } = await params;
    const body = await req.json();
    const parsed = patientSchema.parse(body);
    const patient = await updatePatient(staff.hospitalId, id, parsed);
    return NextResponse.json(patient);
  } catch (error) {
    return errorResponse(error);
  }
}
