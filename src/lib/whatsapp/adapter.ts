import type { OutboundMessage } from "@/lib/whatsapp/types";

/**
 * Everything the conversation engine needs from "WhatsApp" — swapping
 * WHATSAPP_PROVIDER between "mock" and "meta" changes only which adapter
 * `getWhatsappAdapter()` returns; the engine and every state handler are
 * completely unaware of which one is active.
 */
export interface WhatsAppAdapter {
  send(hospitalId: string, to: string, message: OutboundMessage): Promise<void>;
}
