import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { withTenant } from "@/lib/db/tenant";
import { handleIncomingMessage } from "@/lib/whatsapp/conversation-engine";

async function assertCanSimulate(hospitalId: string) {
  const session = await auth();
  if (!session?.user) throw new Error("UNAUTHORIZED");
  if (session.user.role !== "SUPER_ADMIN" && session.user.hospitalId !== hospitalId) {
    throw new Error("FORBIDDEN");
  }
}

// Replays a message through the exact same conversation engine the real
// Meta webhook uses — the only difference is where the message came from.
// Lets the full booking/reschedule/cancel flow be tested before any Meta
// test number exists (PDF §14 Phase 2 goal, available from day one here).
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { hospitalId, patientMobile, text, selectedId } = body as {
    hospitalId: string;
    patientMobile: string;
    text?: string;
    selectedId?: string;
  };

  try {
    await assertCanSimulate(hospitalId);
  } catch {
    return new NextResponse("Forbidden", { status: 403 });
  }

  if (!hospitalId || !patientMobile || (!text && !selectedId)) {
    return new NextResponse("Missing hospitalId, patientMobile, and text or selectedId", { status: 400 });
  }

  const outbound = await handleIncomingMessage(hospitalId, {
    id: randomUUID(),
    from: patientMobile,
    text,
    selectedId,
  });

  return NextResponse.json({ outbound });
}

// History for the simulator chat window on page load/refresh.
export async function GET(req: NextRequest) {
  const hospitalId = req.nextUrl.searchParams.get("hospitalId");
  const patientMobile = req.nextUrl.searchParams.get("patientMobile");
  if (!hospitalId || !patientMobile) {
    return new NextResponse("Missing hospitalId or patientMobile", { status: 400 });
  }

  try {
    await assertCanSimulate(hospitalId);
  } catch {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const messages = await withTenant(hospitalId, (tx) =>
    tx.whatsappMessage.findMany({
      where: { hospitalId, conversation: { patientMobile } },
      orderBy: { createdAt: "asc" },
      take: 200,
    }),
  );

  return NextResponse.json({ messages });
}
