import { randomUUID } from "crypto";
import { prisma } from "./src/lib/db/prisma";
import {
  startHospitalSubscription,
  renewHospitalSubscription,
  markHospitalSubscriptionExpired,
} from "./src/lib/services/hospital.service";

async function main() {
  // Create a throwaway hospital directly (not via createHospitalWithAdmin,
  // to keep this test isolated/simple) to exercise the subscription lifecycle.
  const trialEndsAt = new Date();
  trialEndsAt.setUTCDate(trialEndsAt.getUTCDate() + 7);

  const hospital = await prisma.hospital.create({
    data: {
      id: randomUUID(),
      name: "Subscription Test Hospital",
      timezone: "Asia/Kolkata",
      subscriptionStatus: "TRIAL",
      trialEndsAt,
    },
  });
  console.log("Created:", hospital.subscriptionStatus, "trialEndsAt=", hospital.trialEndsAt?.toISOString());

  const started = await startHospitalSubscription(hospital.id);
  console.log("After start:", started.subscriptionStatus, "subscriptionEndsAt=", started.subscriptionEndsAt?.toISOString());

  const renewed = await renewHospitalSubscription(hospital.id);
  console.log("After renew (while still active):", renewed.subscriptionStatus, "subscriptionEndsAt=", renewed.subscriptionEndsAt?.toISOString());
  // Expect: extended by 30 days from the PREVIOUS subscriptionEndsAt (60 days from create), not from now.

  const expired = await markHospitalSubscriptionExpired(hospital.id);
  console.log("After mark expired:", expired.subscriptionStatus);

  const renewedAfterExpiry = await renewHospitalSubscription(hospital.id);
  console.log(
    "After renew (post-expiry):",
    renewedAfterExpiry.subscriptionStatus,
    "subscriptionEndsAt=",
    renewedAfterExpiry.subscriptionEndsAt?.toISOString(),
  );
  // Expect: ~30 days from NOW (since subscriptionEndsAt was already in the
  // future from the earlier renew — but status was EXPIRED; base logic uses
  // subscriptionEndsAt > now regardless of status field, so this should
  // still extend from the stored future date, not reset to today — let's
  // see which behavior actually happened and confirm it's sensible).

  await prisma.hospital.delete({ where: { id: hospital.id } });
  console.log("Cleaned up test hospital.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
