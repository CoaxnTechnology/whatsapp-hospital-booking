import { NextRequest, NextResponse } from "next/server";
import { requireMobileHospitalAdmin } from "@/lib/auth/mobile";
import { errorResponse } from "@/app/api/mobile/_lib/respond";
import { listCustomMenuItems, createCustomMenuItem, CustomMenuItemLimitError } from "@/lib/services/custom-menu-item.service";
import { upsertCustomMenuItemSchema } from "@/lib/validation/custom-menu-item.schema";

export async function GET(req: NextRequest) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    const items = await listCustomMenuItems(admin.hospitalId);
    return NextResponse.json(items);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    const body = await req.json();
    const parsed = upsertCustomMenuItemSchema.parse(body);
    const item = await createCustomMenuItem(admin.hospitalId, parsed);
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    if (error instanceof CustomMenuItemLimitError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    return errorResponse(error);
  }
}
