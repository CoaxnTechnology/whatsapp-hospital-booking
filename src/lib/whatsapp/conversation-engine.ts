import { randomUUID } from "crypto";
import { withTenant } from "@/lib/db/tenant";
import { getWhatsappAdapter } from "@/lib/whatsapp/get-adapter";
import { messageRetryQueue } from "@/lib/queue/queues";
import { stateHandlers } from "@/lib/whatsapp/states";
import { getMessageTemplates } from "@/lib/services/message-template.service";
import { listCustomMenuItems } from "@/lib/services/custom-menu-item.service";
import { HOSPITAL_UNAVAILABLE_MESSAGE, isHospitalOperational } from "@/lib/services/hospital-access";
import { toAbsoluteLogoUrl } from "@/lib/whatsapp/logo-url";
import type { ConversationData, ConversationState, IncomingMessage, OutboundMessage, StateContext } from "@/lib/whatsapp/types";

const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes idle resets the conversation
const RESTART_COMMANDS = new Set(["hi", "hello", "hey", "menu", "start", "restart"]);

function outboundMessageDbType(message: OutboundMessage) {
  if (message.type === "text") return "TEXT" as const;
  if (message.type === "buttons") return "INTERACTIVE_BUTTONS" as const;
  if (message.type === "image") return "IMAGE" as const;
  return "INTERACTIVE_LIST" as const;
}

/**
 * Single entry point for every inbound WhatsApp message, whichever adapter
 * received it (the real webhook or the dev simulator). Returns the outbound
 * messages so the simulator can render them immediately; the real adapter
 * also gets each one via `adapter.send` for actual delivery.
 */
export async function handleIncomingMessage(
  hospitalId: string,
  incoming: IncomingMessage,
): Promise<OutboundMessage[]> {
  const prepared = await withTenant(hospitalId, async (tx) => {
    const alreadyProcessed = await tx.whatsappMessage.findUnique({ where: { messageId: incoming.id } });
    if (alreadyProcessed) return null; // duplicate webhook delivery — no-op

    const hospital = await tx.hospital.findUniqueOrThrow({ where: { id: hospitalId } });

    let conversation = await tx.whatsappConversation.findUnique({
      where: { hospitalId_patientMobile: { hospitalId, patientMobile: incoming.from } },
    });

    const isStale =
      conversation && Date.now() - conversation.lastInteractionAt.getTime() > SESSION_TIMEOUT_MS;

    if (!conversation) {
      conversation = await tx.whatsappConversation.create({
        data: { hospitalId, patientMobile: incoming.from, currentState: "INITIAL", conversationData: {} },
      });
    } else if (isStale) {
      conversation = await tx.whatsappConversation.update({
        where: { id: conversation.id },
        data: { currentState: "INITIAL", conversationData: {} },
      });
    }

    await tx.whatsappMessage.create({
      data: {
        hospitalId,
        conversationId: conversation.id,
        messageId: incoming.id,
        direction: "INBOUND",
        type: incoming.selectedId ? "INTERACTIVE_LIST" : "TEXT",
        content: { text: incoming.text ?? null, selectedId: incoming.selectedId ?? null },
        deliveryStatus: "DELIVERED",
      },
    });

    let state = conversation.currentState as ConversationState;
    let data = (conversation.conversationData as ConversationData) ?? {};

    const normalized = incoming.text?.trim().toLowerCase();
    if (!incoming.selectedId && normalized && RESTART_COMMANDS.has(normalized)) {
      state = "INITIAL";
      data = {};
    }

    return {
      conversationId: conversation.id,
      hospitalName: hospital.name,
      hospitalLogoUrl: hospital.logoUrl,
      state,
      data,
      blocked: !isHospitalOperational(hospital),
    };
  });

  if (!prepared) return [];

  // Separate top-level calls (not nested inside the withTenant above —
  // Prisma's interactive transactions don't compose that way here) so every
  // state handler can pull a hospital's customized wording/menu the same way
  // it already gets hospitalName.
  const [templates, customMenuItemRows] = await Promise.all([
    getMessageTemplates(hospitalId),
    listCustomMenuItems(hospitalId),
  ]);
  const customMenuItems = customMenuItemRows.map((item) => ({
    id: item.id,
    title: item.title,
    replyMessage: item.replyMessage,
  }));

  const ctx: StateContext = {
    hospitalId,
    hospitalName: prepared.hospitalName,
    patientMobile: incoming.from,
    conversationData: prepared.data,
    incoming,
    templates,
    customMenuItems,
    hospitalLogoUrl: toAbsoluteLogoUrl(prepared.hospitalLogoUrl),
  };

  const handler = stateHandlers[prepared.state] ?? stateHandlers.INITIAL;
  const result = prepared.blocked
    ? {
        nextState: "INITIAL" as ConversationState,
        conversationData: {} as ConversationData,
        outbound: [{ type: "text" as const, text: HOSPITAL_UNAVAILABLE_MESSAGE }],
      }
    : await handler(ctx);

  await withTenant(hospitalId, async (tx) => {
    await tx.whatsappConversation.update({
      where: { id: prepared.conversationId },
      data: {
        currentState: result.nextState,
        conversationData: result.conversationData,
        lastInteractionAt: new Date(),
      },
    });

    for (const message of result.outbound) {
      await tx.whatsappMessage.create({
        data: {
          hospitalId,
          conversationId: prepared.conversationId,
          messageId: randomUUID(),
          direction: "OUTBOUND",
          type: outboundMessageDbType(message),
          content: message,
          deliveryStatus: "SENT",
        },
      });
    }
  });

  // Delivery failures are retried off the hot path (via BullMQ, with
  // backoff) rather than failing the whole webhook request — Meta still
  // needs its fast 200, and the message itself was already persisted above.
  const adapter = getWhatsappAdapter();
  for (const message of result.outbound) {
    try {
      await adapter.send(hospitalId, incoming.from, message);
    } catch (error) {
      console.error("WhatsApp send failed, queuing retry:", error);
      await messageRetryQueue.add("retry-send", { hospitalId, to: incoming.from, message });
    }
  }

  return result.outbound;
}
