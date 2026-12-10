import { NextRequest, NextResponse } from "next/server";
import { requireMobileHospitalAdmin } from "@/lib/auth/mobile";
import { errorResponse } from "@/app/api/mobile/_lib/respond";
import { listMessageTemplates, upsertMessageTemplate, resetMessageTemplate } from "@/lib/services/message-template.service";
import { upsertMessageTemplateSchema, messageTemplateKeySchema } from "@/lib/validation/message-template.schema";

export async function GET(req: NextRequest) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    const templates = await listMessageTemplates(admin.hospitalId);
    return NextResponse.json(templates);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    const body = await req.json();
    const parsed = upsertMessageTemplateSchema.parse(body);
    await upsertMessageTemplate(admin.hospitalId, parsed.key, parsed.body);
    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    const key = messageTemplateKeySchema.parse(req.nextUrl.searchParams.get("key"));
    await resetMessageTemplate(admin.hospitalId, key);
    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}
