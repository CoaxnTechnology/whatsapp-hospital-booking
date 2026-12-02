import type { WhatsAppAdapter } from "@/lib/whatsapp/adapter";
import { MockWhatsAppAdapter } from "@/lib/whatsapp/adapters/mock.adapter";
import { MetaCloudApiAdapter } from "@/lib/whatsapp/adapters/meta-cloud.adapter";

let cached: WhatsAppAdapter | undefined;

export function getWhatsappAdapter(): WhatsAppAdapter {
  if (!cached) {
    cached = process.env.WHATSAPP_PROVIDER === "meta" ? new MetaCloudApiAdapter() : new MockWhatsAppAdapter();
  }
  return cached;
}
