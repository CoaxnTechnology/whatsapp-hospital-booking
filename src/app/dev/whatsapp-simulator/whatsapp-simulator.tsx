"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";

type OutboundMessage =
  | { type: "text"; text: string }
  | { type: "buttons"; body: string; buttons: { id: string; title: string }[] }
  | {
      type: "list";
      body: string;
      buttonLabel: string;
      sections: { title?: string; rows: { id: string; title: string; description?: string }[] }[];
    }
  | { type: "image"; link: string; caption?: string };

type StoredMessage = {
  id: string;
  direction: "INBOUND" | "OUTBOUND";
  type: string;
  content: unknown;
  createdAt: string;
};

type ChatItem =
  | { kind: "patient"; text: string }
  | { kind: "bot"; message: OutboundMessage; answered?: boolean };

function randomMobile() {
  return `9999${Math.floor(100000 + Math.random() * 900000)}`;
}

export function WhatsAppSimulator({
  hospitals,
  canChooseHospital,
}: {
  hospitals: { id: string; name: string }[];
  canChooseHospital: boolean;
}) {
  const [hospitalId, setHospitalId] = useState(hospitals[0]?.id ?? "");
  const [patientMobile, setPatientMobile] = useState(randomMobile());
  const [items, setItems] = useState<ChatItem[]>([]);
  const [textInput, setTextInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [items]);

  useEffect(() => {
    if (!hospitalId) return;
    let cancelled = false;

    async function loadHistory() {
      const res = await fetch(
        `/api/dev/whatsapp-simulate?hospitalId=${hospitalId}&patientMobile=${patientMobile}`,
      );
      if (cancelled) return;
      if (!res.ok) {
        setItems([]);
        return;
      }
      const { messages }: { messages: StoredMessage[] } = await res.json();
      if (cancelled) return;
      setItems(
        messages.map((m) =>
          m.direction === "INBOUND"
            ? { kind: "patient", text: (m.content as { text?: string; selectedId?: string }).text ?? `(selected: ${(m.content as { selectedId?: string }).selectedId})` }
            : { kind: "bot", message: m.content as OutboundMessage, answered: true },
        ),
      );
    }

    loadHistory();
    return () => {
      cancelled = true;
    };
  }, [hospitalId, patientMobile]);

  async function send(payload: { text?: string; selectedId?: string; label: string }) {
    if (!hospitalId || sending) return;
    setSending(true);
    setItems((prev) => [
      ...prev.map((i) => (i.kind === "bot" ? { ...i, answered: true } : i)),
      { kind: "patient", text: payload.label },
    ]);
    try {
      const res = await fetch("/api/dev/whatsapp-simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hospitalId, patientMobile, text: payload.text, selectedId: payload.selectedId }),
      });
      if (res.ok) {
        const { outbound }: { outbound: OutboundMessage[] } = await res.json();
        setItems((prev) => [...prev, ...outbound.map((message) => ({ kind: "bot" as const, message }))]);
      }
    } finally {
      setSending(false);
    }
  }

  function sendText() {
    const text = textInput.trim();
    if (!text) return;
    setTextInput("");
    send({ text, label: text });
  }

  function startNewConversation() {
    setPatientMobile(randomMobile());
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        {canChooseHospital && (
          <div className="flex flex-col gap-1">
            <label className="text-xs text-muted-foreground">Hospital</label>
            <Select value={hospitalId} onValueChange={(v) => setHospitalId(v ?? "")}>
              <SelectTrigger className="w-56">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {hospitals.map((h) => (
                  <SelectItem key={h.id} value={h.id}>
                    {h.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted-foreground">Simulated patient number</label>
          <Input
            value={patientMobile}
            onChange={(e) => setPatientMobile(e.target.value)}
            className="w-40"
          />
        </div>
        <Button variant="outline" onClick={startNewConversation}>
          New conversation
        </Button>
        <Button variant="outline" onClick={() => send({ text: "hi", label: "Hi" })}>
          Send &quot;Hi&quot;
        </Button>
      </div>

      <Card className="flex h-[520px] flex-col gap-3 overflow-y-auto bg-muted/30 p-4">
        {items.length === 0 && (
          <p className="m-auto text-sm text-muted-foreground">
            Send &quot;Hi&quot; to start the conversation, just like a patient would on WhatsApp.
          </p>
        )}
        {items.map((item, i) =>
          item.kind === "patient" ? (
            <div key={i} className="ml-auto max-w-[80%] rounded-lg rounded-tr-none bg-primary px-3 py-2 text-sm text-primary-foreground">
              {item.text}
            </div>
          ) : (
            <BotBubble key={i} message={item.message} answered={item.answered} onSelect={send} />
          ),
        )}
        <div ref={bottomRef} />
      </Card>

      <div className="flex gap-2">
        <Input
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendText()}
          placeholder="Type a message (e.g. patient name, or 'menu' to restart)…"
        />
        <Button onClick={sendText} disabled={sending}>
          Send
        </Button>
      </div>
    </div>
  );
}

function BotBubble({
  message,
  answered,
  onSelect,
}: {
  message: OutboundMessage;
  answered?: boolean;
  onSelect: (payload: { selectedId?: string; label: string }) => void;
}) {
  return (
    <div className="mr-auto max-w-[85%] rounded-lg rounded-tl-none bg-background px-3 py-2 text-sm shadow-sm">
      {message.type === "image" ? (
        // eslint-disable-next-line @next/next/no-img-element -- arbitrary external/local URL, simulator preview only
        <img src={message.link} alt={message.caption ?? "Hospital logo"} className="max-h-24 rounded bg-white object-contain p-1" />
      ) : (
        <p className="whitespace-pre-line">{message.type === "text" ? message.text : message.body}</p>
      )}
      {message.type === "buttons" && (
        <div className="mt-2 flex flex-wrap gap-2">
          {message.buttons.map((b) => (
            <Button
              key={b.id}
              size="sm"
              variant="secondary"
              disabled={answered}
              onClick={() => onSelect({ selectedId: b.id, label: b.title })}
            >
              {b.title}
            </Button>
          ))}
        </div>
      )}
      {message.type === "list" && (
        <div className="mt-2 flex flex-col gap-1">
          {message.sections.flatMap((s) => s.rows).map((r) => (
            <Button
              key={r.id}
              size="sm"
              variant="secondary"
              className="justify-start"
              disabled={answered}
              onClick={() => onSelect({ selectedId: r.id, label: r.title })}
            >
              {r.title}
              {r.description && <span className="ml-1 text-xs opacity-70">· {r.description}</span>}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
