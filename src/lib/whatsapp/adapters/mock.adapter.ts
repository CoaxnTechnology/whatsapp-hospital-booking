import type { WhatsAppAdapter } from "@/lib/whatsapp/adapter";
import type { OutboundMessage } from "@/lib/whatsapp/types";

/**
 * Dev-only adapter: there's nothing to actually deliver to, so this just
 * logs. The /dev/whatsapp-simulator page gets its replies straight from
 * conversation-engine's return value, not from this adapter — this class
 * exists so the engine's call site (`adapter.send(...)`) is identical
 * whether WHATSAPP_PROVIDER is "mock" or "meta".
 */
export class MockWhatsAppAdapter implements WhatsAppAdapter {
  async send(hospitalId: string, to: string, message: OutboundMessage): Promise<void> {
    console.log(`[mock-whatsapp] hospital=${hospitalId} -> ${to}:`, JSON.stringify(message));
  }
}
