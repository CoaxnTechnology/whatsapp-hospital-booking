import { randomUUID } from "crypto";
import { withTenant } from "@/lib/db/tenant";
import { getWhatsappAdapter } from "@/lib/whatsapp/get-adapter";
import { messageRetryQueue } from "@/lib/queue/queues";
import { getMessageTemplates } from "@/lib/services/message-template.service";
import { prisma } from "@/lib/db/prisma";
import { isHospitalOperational } from "@/lib/services/hospital-access";
import { appointmentCompletedMessage, rescheduledMessage, cancelledMessage } from "@/lib/whatsapp/messages";
import type { OutboundMessage } from "@/lib/whatsapp/types";

/**
 * One-off outbound notifications triggered by dashboard staff actions (not
 * an inbound WhatsApp message), so they go straight through the adapter
 * instead of the turn-based conversation engine / state machine.
 */
async function sendAdHocNotification(hospitalId: string, patientMobile: string, message: OutboundMessage) {
  const hospital = await prisma.hospital.findUnique({
    where: { id: hospitalId },
    select: { status: true, subscriptionStatus: true, trialEndsAt: true, subscriptionEndsAt: true },
  });
  if (!hospital || !isHospitalOperational(hospital)) return;

  // Log it against the patient's conversation if one already exists, so it
  // shows up in their WhatsApp history — but don't create one just for this;
  // an ad-hoc notification isn't a conversation turn.
  const conversation = await withTenant(hospitalId, (tx) =>
    tx.whatsappConversation.findUnique({
      where: { hospitalId_patientMobile: { hospitalId, patientMobile } },
    }),
  );
  if (conversation) {
    await withTenant(hospitalId, (tx) =>
      tx.whatsappMessage.create({
        data: {
          hospitalId,
          conversationId: conversation.id,
          messageId: randomUUID(),
          direction: "OUTBOUND",
          type: "TEXT",
          content: message,
          deliveryStatus: "SENT",
        },
      }),
    );
  }

  const adapter = getWhatsappAdapter();
  try {
    await adapter.send(hospitalId, patientMobile, message);
  } catch (error) {
    console.error("WhatsApp send failed, queuing retry:", error);
    await messageRetryQueue.add("retry-send", { hospitalId, to: patientMobile, message });
  }
}

export async function notifyAppointmentCompleted(params: {
  hospitalId: string;
  hospitalName: string;
  patientMobile: string;
  doctorName: string;
  date: string;
  startTime: string;
}) {
  const templates = await getMessageTemplates(params.hospitalId);
  const message = appointmentCompletedMessage(templates.APPOINTMENT_COMPLETED, {
    hospitalName: params.hospitalName,
    doctorName: params.doctorName,
    date: params.date,
    startTime: params.startTime,
  });
  await sendAdHocNotification(params.hospitalId, params.patientMobile, message);
}

/** For dashboard-initiated reschedules only — the WhatsApp-flow reschedule
 *  already sends this exact message as part of its own conversation reply. */
export async function notifyAppointmentRescheduled(params: {
  hospitalId: string;
  hospitalName: string;
  patientMobile: string;
  doctorName: string;
  fromDate: string;
  fromStartTime: string;
  date: string;
  startTime: string;
  patientName: string;
  bookingReference: string;
}) {
  const templates = await getMessageTemplates(params.hospitalId);
  const message = rescheduledMessage(templates.RESCHEDULED, {
    fromDate: params.fromDate,
    fromStartTime: params.fromStartTime,
    date: params.date,
    startTime: params.startTime,
    patientName: params.patientName,
    bookingReference: params.bookingReference,
  });
  await sendAdHocNotification(params.hospitalId, params.patientMobile, message);
}

/** For dashboard-initiated cancellations only — the WhatsApp-flow cancel
 *  already sends this exact message as part of its own conversation reply. */
export async function notifyAppointmentCancelled(params: { hospitalId: string; patientMobile: string }) {
  const templates = await getMessageTemplates(params.hospitalId);
  const message = cancelledMessage(templates.CANCELLED);
  await sendAdHocNotification(params.hospitalId, params.patientMobile, message);
}
