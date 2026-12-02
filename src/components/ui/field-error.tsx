import { CircleAlert } from "lucide-react";

export function FieldError({ messages, message }: { messages?: string[]; message?: string }) {
  const text = message ?? messages?.[0];
  if (!text) return null;
  return (
    <p className="flex items-center gap-1 text-sm text-destructive">
      <CircleAlert className="size-3.5 shrink-0" />
      {text}
    </p>
  );
}
