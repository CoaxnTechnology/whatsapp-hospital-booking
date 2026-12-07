import { Worker } from "bullmq";
import { redisConnection } from "@/lib/queue/connection";
import type { MessageRetryJobData } from "@/lib/queue/queues";
import { getWhatsappAdapter } from "@/lib/whatsapp/get-adapter";
import { prisma } from "@/lib/db/prisma";
import { HOSPITAL_UNAVAILABLE_MESSAGE, isHospitalOperational } from "@/lib/services/hospital-access";

export const messageRetryWorker = new Worker<MessageRetryJobData>(
  "whatsapp-message-retry",
  async (job) => {
    const { hospitalId, to, message } = job.data;
    const hospital = await prisma.hospital.findUnique({
      where: { id: hospitalId },
      select: { status: true, subscriptionStatus: true, trialEndsAt: true, subscriptionEndsAt: true },
    });
    const isUnavailableNotice = message.type === "text" && message.text === HOSPITAL_UNAVAILABLE_MESSAGE;
    if ((!hospital || !isHospitalOperational(hospital)) && !isUnavailableNotice) return;
    await getWhatsappAdapter().send(hospitalId, to, message);
  },
  { connection: redisConnection },
);

messageRetryWorker.on("failed", (job, err) => {
  console.error(`Message retry job ${job?.id} failed (attempt ${job?.attemptsMade}):`, err);
});
