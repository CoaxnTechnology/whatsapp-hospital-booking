import { NextRequest, NextResponse } from "next/server";
import { requireMobileHospitalAdmin } from "@/lib/auth/mobile";
import { errorResponse } from "@/app/api/mobile/_lib/respond";
import { connectWhatsappAccount, disconnectWhatsappAccount } from "@/lib/services/whatsapp-account.service";
import { connectWhatsappSchema } from "@/lib/validation/whatsapp.schema";

/** Strips the encrypted Meta access token before a WhatsappAccount row reaches a JSON response. */
function sanitizeAccount<T extends { encryptedAccessToken?: unknown }>(account: T): Omit<T, "encryptedAccessToken"> {
  const { encryptedAccessToken: _encryptedAccessToken, ...rest } = account;
  return rest;
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    const body = await req.json();
    const parsed = connectWhatsappSchema.parse(body);
    const account = await connectWhatsappAccount(admin.hospitalId, parsed);
    return NextResponse.json(sanitizeAccount(account));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await requireMobileHospitalAdmin(req);
    const account = await disconnectWhatsappAccount(admin.hospitalId);
    return NextResponse.json(sanitizeAccount(account));
  } catch (error) {
    return errorResponse(error);
  }
}
