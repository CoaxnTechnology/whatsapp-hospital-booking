import type { WhatsAppAdapter } from "@/lib/whatsapp/adapter";
import type { OutboundMessage } from "@/lib/whatsapp/types";
import { getWhatsappAccount } from "@/lib/services/whatsapp-account.service";
import { decrypt } from "@/lib/crypto";

const GRAPH_API_VERSION = "v21.0";

function toMetaPayload(to: string, message: OutboundMessage) {
  switch (message.type) {
    case "text":
      return { messaging_product: "whatsapp", to, type: "text", text: { body: message.text } };
    case "buttons":
      return {
        messaging_product: "whatsapp",
        to,
        type: "interactive",
        interactive: {
          type: "button",
          body: { text: message.body },
          action: {
            buttons: message.buttons.map((b) => ({
              type: "reply",
              reply: { id: b.id, title: b.title.slice(0, 20) },
            })),
          },
        },
      };
    case "list":
      return {
        messaging_product: "whatsapp",
        to,
        type: "interactive",
        interactive: {
          type: "list",
          body: { text: message.body },
          action: {
            button: message.buttonLabel.slice(0, 20),
            sections: message.sections.map((s) => ({
              title: s.title?.slice(0, 24),
              rows: s.rows.map((r) => ({
                id: r.id,
                title: r.title.slice(0, 24),
                description: r.description?.slice(0, 72),
              })),
            })),
          },
        },
      };
    case "image":
      // Meta fetches `link` itself — no separate media-upload call needed.
      return {
        messaging_product: "whatsapp",
        to,
        type: "image",
        image: { link: message.link, ...(message.caption ? { caption: message.caption } : {}) },
      };
  }
}

/**
 * Real Meta WhatsApp Cloud API adapter — not wired in by default
 * (WHATSAPP_PROVIDER=mock). Once a hospital has real test/production
 * credentials stored via connectWhatsappAccount(), set
 * WHATSAPP_PROVIDER=meta and this takes over with zero changes to the
 * conversation engine or state handlers.
 */
export class MetaCloudApiAdapter implements WhatsAppAdapter {
  async send(hospitalId: string, to: string, message: OutboundMessage): Promise<void> {
    const account = await getWhatsappAccount(hospitalId);
    if (!account?.phoneNumberId || !account.encryptedAccessToken) {
      throw new Error(`Hospital ${hospitalId} has no connected WhatsApp account`);
    }

    const accessToken = decrypt(account.encryptedAccessToken);
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_API_VERSION}/${account.phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(toMetaPayload(to, message)),
      },
    );

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Meta Cloud API send failed (${res.status}): ${body}`);
    }
  }
}
