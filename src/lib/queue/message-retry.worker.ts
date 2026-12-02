import { Worker } from "bullmq";
import { redisConnection } from "@/lib/queue/connection";
import type { MessageRetryJobData } from "@/lib/queue/queues";
import { getWhatsappAdapter } from "@/lib/whatsapp/get-adapter";

export const messageRetryWorker = new Worker<MessageRetryJobData>(
  "whatsapp-message-retry",
  async (job) => {
    const { hospitalId, to, message } = job.data;
    await getWhatsappAdapter().send(hospitalId, to, message);
  },
  { connection: redisConnection },
);

messageRetryWorker.on("failed", (job, err) => {
  console.error(`Message retry job ${job?.id} failed (attempt ${job?.attemptsMade}):`, err);
});
