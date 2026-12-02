"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { ShieldCheck, ShieldAlert, ShieldX, MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { setHospitalStatusAction } from "@/app/super-admin/actions";

const STATUSES = ["ACTIVE", "SUSPENDED", "DEACTIVATED"] as const;

const ICONS = {
  ACTIVE: ShieldCheck,
  SUSPENDED: ShieldAlert,
  DEACTIVATED: ShieldX,
};

export function HospitalStatusActions({
  hospitalId,
  currentStatus,
}: {
  hospitalId: string;
  currentStatus: (typeof STATUSES)[number];
}) {
  const [pending, startTransition] = useTransition();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="icon" disabled={pending} aria-label="Change hospital status">
            <MoreHorizontal className="size-4" />
          </Button>
        }
      />
      <DropdownMenuContent align="end">
        {STATUSES.filter((s) => s !== currentStatus).map((status) => {
          const Icon = ICONS[status];
          return (
            <DropdownMenuItem
              key={status}
              variant={status === "DEACTIVATED" ? "destructive" : "default"}
              onClick={() =>
                startTransition(async () => {
                  await setHospitalStatusAction(hospitalId, status);
                  toast.success(`Hospital marked ${status.toLowerCase()}`);
                })
              }
            >
              <Icon className="size-4" />
              Mark {status.charAt(0) + status.slice(1).toLowerCase()}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
