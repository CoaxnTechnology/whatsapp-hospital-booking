import type { AppointmentStatus } from "@/generated/prisma/enums";
import { ToneBadge, type Tone } from "@/components/dashboard/tone-badge";

const tones: Record<AppointmentStatus, Tone> = {
  CONFIRMED: "blue",
  ARRIVED: "amber",
  COMPLETED: "green",
  CANCELLED: "rose",
  NO_SHOW: "slate",
};

export function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  return <ToneBadge tone={tones[status]}>{status.replace("_", " ")}</ToneBadge>;
}
