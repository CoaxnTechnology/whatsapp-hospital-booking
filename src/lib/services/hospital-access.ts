type HospitalAccessFields = {
  status: string;
  subscriptionStatus: string;
  trialEndsAt: Date | null;
  subscriptionEndsAt: Date | null;
};

export const HOSPITAL_UNAVAILABLE_MESSAGE =
  "Service temporarily unavailable. Please contact the hospital directly.";

/** A hospital is usable only while both its account and billing period are current. */
export function isHospitalOperational(hospital: HospitalAccessFields, now = new Date()): boolean {
  if (hospital.status !== "ACTIVE") return false;
  if (hospital.subscriptionStatus === "EXPIRED" || hospital.subscriptionStatus === "SUSPENDED") return false;
  if (hospital.subscriptionStatus === "TRIAL" && hospital.trialEndsAt && hospital.trialEndsAt <= now) return false;
  if (hospital.subscriptionStatus === "ACTIVE" && hospital.subscriptionEndsAt && hospital.subscriptionEndsAt <= now) return false;
  return true;
}
