"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { CreditCard, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import {
  startHospitalSubscriptionAction,
  renewHospitalSubscriptionAction,
  markHospitalSubscriptionExpiredAction,
} from "@/app/super-admin/actions";

/**
 * Subscription billing here is entirely manual (hospitals pay in cash, no
 * payment gateway) — these buttons are Super Admin recording what already
 * happened in real life, not triggering any actual charge.
 */
export function SubscriptionActions({
  hospitalId,
  subscriptionStatus,
}: {
  hospitalId: string;
  subscriptionStatus: "TRIAL" | "ACTIVE" | "EXPIRED" | "SUSPENDED";
}) {
  const [pending, startTransition] = useTransition();
  const [expireConfirmOpen, setExpireConfirmOpen] = useState(false);

  function run(action: () => Promise<void>, successLabel: string) {
    startTransition(async () => {
      await action();
      toast.success(successLabel);
    });
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {subscriptionStatus === "TRIAL" && (
          <Button
            size="sm"
            disabled={pending}
            onClick={() => run(() => startHospitalSubscriptionAction(hospitalId), "Paid subscription started")}
          >
            <CreditCard className="size-3.5" />
            Start paid subscription
          </Button>
        )}
        {subscriptionStatus !== "TRIAL" && (
          <Button
            size="sm"
            variant="outline"
            disabled={pending}
            onClick={() => run(() => renewHospitalSubscriptionAction(hospitalId), "Subscription renewed +1 month")}
          >
            <CheckCircle2 className="size-3.5" />
            Payment received — renew 1 month
          </Button>
        )}
        {subscriptionStatus === "ACTIVE" && (
          <Button size="sm" variant="outline" disabled={pending} onClick={() => setExpireConfirmOpen(true)}>
            <XCircle className="size-3.5" />
            Mark expired
          </Button>
        )}
      </div>

      <AlertDialog open={expireConfirmOpen} onOpenChange={setExpireConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Expire this hospital&apos;s subscription?</AlertDialogTitle>
            <AlertDialogDescription>
              Staff dashboard access and WhatsApp booking, rescheduling, and cancellation will be blocked. Patients
              who message the hospital will receive a service-unavailable notice. After payment, renew the
              subscription; if the hospital is also suspended or deactivated, set its account status to Active
              separately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => run(() => markHospitalSubscriptionExpiredAction(hospitalId), "Marked expired")}
            >
              Expire subscription
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
