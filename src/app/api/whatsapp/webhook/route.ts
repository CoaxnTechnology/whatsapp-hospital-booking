import { NextRequest, NextResponse } from "next/server";
import { verifyMetaSignature } from "@/lib/whatsapp/webhook-verify";
import { parseMetaWebhookPayload } from "@/lib/whatsapp/meta-payload";
import { resolveHospitalIdByPhoneNumberId } from "@/lib/services/whatsapp-account.service";
import { handleIncomingMessage } from "@/lib/whatsapp/conversation-engine";

// Meta's webhook verification handshake (done once, when the webhook URL is configured).
export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get("hub.mode");
  const token = req.nextUrl.searchParams.get("hub.verify_token");
  const challenge = req.nextUrl.searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN) {
    return new NextResponse(challenge ?? "", { status: 200 });
  }
  return new NextResponse("Forbidden", { status: 403 });
}

// Inbound messages from every connected hospital arrive here — one central
// webhook, tenant resolved per-message via phone_number_id (PDF §12).
export async function POST(req: NextRequest) {
  const rawBody = await req.text();

  if (!verifyMetaSignature(rawBody, req.headers.get("x-hub-signature-256"))) {
    return new NextResponse("Invalid signature", { status: 401 });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return new NextResponse("Invalid JSON", { status: 400 });
  }

  const entries = parseMetaWebhookPayload(body);

  for (const { phoneNumberId, message } of entries) {
    const hospitalId = await resolveHospitalIdByPhoneNumberId(phoneNumberId);
    if (!hospitalId) {
      console.warn(`No hospital mapped to phone_number_id=${phoneNumberId}, dropping message`);
      continue;
    }
    // handleIncomingMessage is idempotent on message.id, so Meta's at-least-once
    // delivery retries are safe to process again.
    await handleIncomingMessage(hospitalId, message);
  }

  // Meta requires a fast 200 response regardless of downstream outcome.
  return NextResponse.json({ status: "ok" });
}
