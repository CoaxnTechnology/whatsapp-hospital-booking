import { Queue } from "bullmq";
import { redisConnection } from "@/lib/queue/connection";

export type ReminderJobData = {
  hospitalId: string;
  appointmentId: string;
  label: "24h" | "2h";
};

export type MessageRetryJobData = {
  hospitalId: string;
  to: string;
  message: import("@/lib/whatsapp/types").OutboundMessage;
};

export const reminderQueue = new Queue<ReminderJobData>("appointment-reminders", {
  connection: redisConnection,
});

export const messageRetryQueue = new Queue<MessageRetryJobData>("whatsapp-message-retry", {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 5,
    backoff: { type: "exponential", delay: 5000 },
  },
});

export const subscriptionExpiryQueue = new Queue("subscription-expiry-check", {
  connection: redisConnection,
});

/** Idempotent: re-running this on worker restart just re-upserts the same hourly schedule, no duplicate jobs. */
export async function scheduleSubscriptionExpiryCheck() {
  await subscriptionExpiryQueue.upsertJobScheduler(
    "hourly-subscription-expiry-check",
    { every: 60 * 60 * 1000 },
    { name: "check", opts: { removeOnComplete: true, removeOnFail: true } },
  );
}

/** Enqueues the 24h/2h-before reminders for a freshly booked appointment, skipping any that are already in the past. */
export async function scheduleAppointmentReminders(params: {
  hospitalId: string;
  appointmentId: string;
  appointmentStartsAt: Date;
}) {
  const { hospitalId, appointmentId, appointmentStartsAt } = params;
  const now = Date.now();

  const reminders: { label: "24h" | "2h"; atMsBefore: number }[] = [
    { label: "24h", atMsBefore: 24 * 60 * 60 * 1000 },
    { label: "2h", atMsBefore: 2 * 60 * 60 * 1000 },
  ];

  for (const r of reminders) {
    const runAt = appointmentStartsAt.getTime() - r.atMsBefore;
    const delay = runAt - now;
    if (delay <= 0) continue; // not enough lead time for this reminder
    await reminderQueue.add(
      `${appointmentId}-${r.label}`,
      { hospitalId, appointmentId, label: r.label },
      { delay, jobId: `${appointmentId}-${r.label}`, removeOnComplete: true, removeOnFail: true },
    );
  }
}

/** Cancelling/rescheduling an appointment invalidates any reminders already queued for it. */
export async function cancelAppointmentReminders(appointmentId: string) {
  for (const label of ["24h", "2h"] as const) {
    const job = await reminderQueue.getJob(`${appointmentId}-${label}`);
    await job?.remove();
  }
}
