import { randomUUID } from "crypto";
import { withTenant } from "@/lib/db/tenant";
import { getWhatsappAdapter } from "@/lib/whatsapp/get-adapter";
import { messageRetryQueue } from "@/lib/queue/queues";
import { getMessageTemplates } from "@/lib/services/message-template.service";
import { appointmentCompletedMessage } from "@/lib/whatsapp/messages";

/**
 * One-off outbound notifications triggered by dashboard staff actions (not
 * an inbound WhatsApp message), so they go straight through the adapter
 * instead of the turn-based conversation engine / state machine.
 */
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

  // Log it against the patient's conversation if one already exists, so it
  // shows up in their WhatsApp history — but don't create one just for this;
  // an ad-hoc notification isn't a conversation turn.
  const conversation = await withTenant(params.hospitalId, (tx) =>
    tx.whatsappConversation.findUnique({
      where: { hospitalId_patientMobile: { hospitalId: params.hospitalId, patientMobile: params.patientMobile } },
    }),
  );
  if (conversation) {
    await withTenant(params.hospitalId, (tx) =>
      tx.whatsappMessage.create({
        data: {
          hospitalId: params.hospitalId,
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
    await adapter.send(params.hospitalId, params.patientMobile, message);
  } catch (error) {
    console.error("WhatsApp send failed, queuing retry:", error);
    await messageRetryQueue.add("retry-send", {
      hospitalId: params.hospitalId,
      to: params.patientMobile,
      message,
    });
  }
}
