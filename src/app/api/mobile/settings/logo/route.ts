import { NextRequest, NextResponse } from "next/server";
import { requireMobileHospitalAdmin } from "@/lib/auth/mobile";
import { errorResponse } from "@/app/api/mobile/_lib/respond";
import { saveHospitalLogo, removeHospitalLogo } from "@/lib/services/hospital.service";

export async function POST(req: NextRequest) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    const formData = await req.formData();
    const file = formData.get("logo");
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Choose an image file to upload" }, { status: 400 });
    }
    const hospital = await saveHospitalLogo(admin.hospitalId, file);
    return NextResponse.json(hospital);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    await removeHospitalLogo(admin.hospitalId);
    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}
