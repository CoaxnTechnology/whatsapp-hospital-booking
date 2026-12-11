import { Worker } from "bullmq";
import { redisConnection } from "@/lib/queue/connection";
import { prisma } from "@/lib/db/prisma";
import { getEffectiveSubscriptionStatus } from "@/lib/services/hospital-access";
import { markHospitalSubscriptionExpired } from "@/lib/services/hospital.service";

const SYSTEM_ACTOR = { id: null, name: "Automated billing check", email: "system@automated" };

export const subscriptionExpiryWorker = new Worker(
  "subscription-expiry-check",
  async () => {
    const hospitals = await prisma.hospital.findMany({
      where: { subscriptionStatus: { in: ["TRIAL", "ACTIVE"] } },
    });

    for (const hospital of hospitals) {
      if (getEffectiveSubscriptionStatus(hospital) !== "EXPIRED") continue;
      await markHospitalSubscriptionExpired(
        hospital.id,
        "Subscription period ended without a recorded payment (automated check).",
        SYSTEM_ACTOR,
      );
    }
  },
  { connection: redisConnection },
);

subscriptionExpiryWorker.on("failed", (job, err) => {
  console.error(`Subscription expiry check job ${job?.id} failed:`, err);
});
