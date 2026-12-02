import { Badge } from "@/components/ui/badge";
import type { AppointmentStatus } from "@/generated/prisma/enums";

const variants: Record<AppointmentStatus, "default" | "secondary" | "destructive" | "outline"> = {
  CONFIRMED: "default",
  ARRIVED: "secondary",
  COMPLETED: "outline",
  CANCELLED: "destructive",
  NO_SHOW: "destructive",
};

export function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  return <Badge variant={variants[status]}>{status.replace("_", " ")}</Badge>;
}
