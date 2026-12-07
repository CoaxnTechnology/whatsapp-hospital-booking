type HospitalAccessFields = {
  status: string;
  subscriptionStatus: string;
  trialEndsAt: Date | null;
  subscriptionEndsAt: Date | null;
};

export const HOSPITAL_UNAVAILABLE_MESSAGE =
  "Service temporarily unavailable. Please contact the hospital directly.";

export function getEffectiveSubscriptionStatus(
  hospital: HospitalAccessFields,
  now = new Date(),
): "TRIAL" | "ACTIVE" | "EXPIRED" | "SUSPENDED" {
  if (hospital.subscriptionStatus === "TRIAL" && hospital.trialEndsAt && hospital.trialEndsAt <= now) return "EXPIRED";
  if (hospital.subscriptionStatus === "ACTIVE" && hospital.subscriptionEndsAt && hospital.subscriptionEndsAt <= now) return "EXPIRED";
  return hospital.subscriptionStatus as "TRIAL" | "ACTIVE" | "EXPIRED" | "SUSPENDED";
}

/** A hospital is usable only while both its account and billing period are current. */
export function isHospitalOperational(hospital: HospitalAccessFields, now = new Date()): boolean {
  if (hospital.status !== "ACTIVE") return false;
  const subscriptionStatus = getEffectiveSubscriptionStatus(hospital, now);
  return subscriptionStatus === "TRIAL" || subscriptionStatus === "ACTIVE";
}
