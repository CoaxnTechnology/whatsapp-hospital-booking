// Background worker process: `npm run worker`. Shares every lib/ module with
// the Next.js app (same Prisma client, same conversation/adapter code) — this
// is a second entrypoint into the same codebase, not a separate backend.
import "@/lib/queue/reminder.worker";
import "@/lib/queue/message-retry.worker";

console.log("Worker process started: processing appointment-reminders and whatsapp-message-retry queues.");
