"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { setHospitalUserStatusAction } from "./actions";

export function UserStatusToggle({
  userId,
  status,
  disabled,
}: {
  userId: string;
  status: "ACTIVE" | "INACTIVE";
  disabled?: boolean;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <Switch
      checked={status === "ACTIVE"}
      disabled={disabled || pending}
      onCheckedChange={(checked) =>
        startTransition(async () => {
          await setHospitalUserStatusAction(userId, checked ? "ACTIVE" : "INACTIVE");
          toast.success(checked ? "User activated" : "User deactivated");
        })
      }
    />
  );
}
