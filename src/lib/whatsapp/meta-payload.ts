import type { IncomingMessage } from "@/lib/whatsapp/types";

type ParsedEntry = { phoneNumberId: string; message: IncomingMessage };

/**
 * Flattens a Meta Cloud API webhook POST body into normalized
 * (phoneNumberId, IncomingMessage) pairs. A single payload can contain
 * messages for multiple entries/changes in principle; in practice it's
 * almost always one.
 */
export function parseMetaWebhookPayload(body: unknown): ParsedEntry[] {
  const results: ParsedEntry[] = [];
  const entries = (body as { entry?: unknown[] })?.entry;
  if (!Array.isArray(entries)) return results;

  for (const entry of entries) {
    const changes = (entry as { changes?: unknown[] })?.changes;
    if (!Array.isArray(changes)) continue;

    for (const change of changes) {
      const value = (change as { value?: Record<string, unknown> })?.value;
      const phoneNumberId = (value?.metadata as { phone_number_id?: string } | undefined)?.phone_number_id;
      const messages = value?.messages as Record<string, unknown>[] | undefined;
      if (!phoneNumberId || !Array.isArray(messages)) continue;

      for (const m of messages) {
        const id = m.id as string;
        const from = m.from as string;
        if (!id || !from) continue;

        if (m.type === "text") {
          results.push({ phoneNumberId, message: { id, from, text: (m.text as { body?: string })?.body } });
        } else if (m.type === "interactive") {
          const interactive = m.interactive as {
            button_reply?: { id: string };
            list_reply?: { id: string };
          };
          const selectedId = interactive.button_reply?.id ?? interactive.list_reply?.id;
          if (selectedId) results.push({ phoneNumberId, message: { id, from, selectedId } });
        }
      }
    }
  }

  return results;
}
