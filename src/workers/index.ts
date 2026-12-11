// Background worker process: `npm run worker`. Shares every lib/ module with
// the Next.js app (same Prisma client, same conversation/adapter code) — this
// is a second entrypoint into the same codebase, not a separate backend.
import "@/lib/queue/reminder.worker";
import "@/lib/queue/message-retry.worker";
import "@/lib/queue/subscription-expiry.worker";
import { scheduleSubscriptionExpiryCheck } from "@/lib/queue/queues";

scheduleSubscriptionExpiryCheck();

console.log(
  "Worker process started: processing appointment-reminders, whatsapp-message-retry, and subscription-expiry-check queues.",
);
