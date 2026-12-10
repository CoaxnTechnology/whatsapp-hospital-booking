import { NextRequest, NextResponse } from "next/server";
import { requireMobileHospitalAdmin } from "@/lib/auth/mobile";
import { errorResponse } from "@/app/api/mobile/_lib/respond";
import { updateCustomMenuItem, deleteCustomMenuItem } from "@/lib/services/custom-menu-item.service";
import { upsertCustomMenuItemSchema } from "@/lib/validation/custom-menu-item.schema";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    const { id } = await params;
    const body = await req.json();
    const parsed = upsertCustomMenuItemSchema.parse(body);
    const item = await updateCustomMenuItem(admin.hospitalId, id, parsed);
    return NextResponse.json(item);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    const { id } = await params;
    await deleteCustomMenuItem(admin.hospitalId, id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}
