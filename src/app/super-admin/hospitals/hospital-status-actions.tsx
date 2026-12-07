"use client";

import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { ShieldCheck, ShieldAlert, ShieldX, MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { setHospitalStatusAction } from "@/app/super-admin/actions";

const STATUSES = ["ACTIVE", "SUSPENDED", "DEACTIVATED"] as const;
type HospitalStatus = (typeof STATUSES)[number];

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
  currentStatus: HospitalStatus;
}) {
  const [pending, startTransition] = useTransition();
  const [targetStatus, setTargetStatus] = useState<HospitalStatus | null>(null);

  function submitStatusChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!targetStatus) return;
    const form = event.currentTarget;
    const formData = new FormData(form);
    const reason = String(formData.get("reason") ?? "").trim();
    const nextStatus = targetStatus;
    startTransition(async () => {
      try {
        await setHospitalStatusAction(hospitalId, nextStatus, reason);
        toast.success(nextStatus === "ACTIVE"
          ? "Account marked active; service access depends on subscription status"
          : `Hospital marked ${nextStatus.toLowerCase()}`);
        form.reset();
        setTargetStatus(null);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not update hospital status");
      }
    });
  }

  const targetLabel = targetStatus ? targetStatus.charAt(0) + targetStatus.slice(1).toLowerCase() : "";
  const TargetIcon = targetStatus ? ICONS[targetStatus] : ShieldAlert;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon" disabled={pending} aria-label="Change hospital status">
              <MoreHorizontal className="size-4" />
            </Button>
          }
        />
        <DropdownMenuContent align="end">
          {STATUSES.filter((status) => status !== currentStatus).map((status) => {
            const Icon = ICONS[status];
            return (
              <DropdownMenuItem key={status} variant={status === "DEACTIVATED" ? "destructive" : "default"} onClick={() => setTargetStatus(status)}>
                <Icon className="size-4" />
                {status === "ACTIVE" ? "Reactivate and restore access" : `Mark ${statusLabel(status)}`}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={targetStatus !== null} onOpenChange={(open) => !open && setTargetStatus(null)}>
        <AlertDialogContent size="sm">
          <form onSubmit={submitStatusChange}>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <TargetIcon className="size-4" />
                {targetStatus === "ACTIVE" ? "Restore hospital access?" : `Change account status to ${targetLabel}?`}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {targetStatus === "ACTIVE"
                  ? "This restores staff dashboard access only if the subscription is current. Add a note explaining why the account is being reactivated."
                  : "This immediately blocks hospital staff access and WhatsApp operations. Record why this account status is changing."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="my-4 space-y-2">
              <label htmlFor="status-change-reason" className="text-sm font-medium">Reason (required)</label>
              <Textarea id="status-change-reason" name="reason" required minLength={3} maxLength={500} rows={3} placeholder="For example: payment confirmed, policy review, or hospital request" />
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel type="button" disabled={pending}>Cancel</AlertDialogCancel>
              <AlertDialogAction type="submit" disabled={pending} variant={targetStatus === "DEACTIVATED" ? "destructive" : "default"}>
                {pending ? "Saving…" : targetStatus === "ACTIVE" ? "Restore access" : `Set ${targetLabel}`}
              </AlertDialogAction>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function statusLabel(status: HospitalStatus) {
  return status.charAt(0) + status.slice(1).toLowerCase();
}
