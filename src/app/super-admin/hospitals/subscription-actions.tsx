"use client";

import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { CreditCard, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { markHospitalSubscriptionExpiredAction, recordHospitalPaymentAction } from "@/app/super-admin/actions";

/** Super Admin records payments received outside the app; no charge is initiated. */
export function SubscriptionActions({
  hospitalId,
  subscriptionStatus,
}: {
  hospitalId: string;
  subscriptionStatus: "TRIAL" | "ACTIVE" | "EXPIRED" | "SUSPENDED";
}) {
  const [pending, startTransition] = useTransition();
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [expireOpen, setExpireOpen] = useState(false);

  function submitPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    startTransition(async () => {
      try {
        await recordHospitalPaymentAction(hospitalId, formData);
        toast.success(subscriptionStatus === "TRIAL" ? "Payment recorded and subscription started" : "Payment recorded and subscription renewed");
        form.reset();
        setPaymentOpen(false);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not record payment");
      }
    });
  }

  function submitExpiration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const reason = String(formData.get("reason") ?? "").trim();
    startTransition(async () => {
      try {
        await markHospitalSubscriptionExpiredAction(hospitalId, reason);
        toast.success("Subscription marked expired; access is blocked");
        form.reset();
        setExpireOpen(false);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not mark subscription expired");
      }
    });
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" disabled={pending} onClick={() => setPaymentOpen(true)}>
          <CreditCard className="size-3.5" />
          {subscriptionStatus === "TRIAL" ? "Record payment & start" : "Record payment & renew 1 month"}
        </Button>
        {(subscriptionStatus === "ACTIVE" || subscriptionStatus === "TRIAL") && (
          <Button size="sm" variant="outline" disabled={pending} onClick={() => setExpireOpen(true)}>
            <XCircle className="size-3.5" />
            Mark expired
          </Button>
        )}
      </div>

      <AlertDialog open={paymentOpen} onOpenChange={setPaymentOpen}>
        <AlertDialogContent size="sm">
          <form onSubmit={submitPayment}>
            <AlertDialogHeader>
              <AlertDialogTitle>{subscriptionStatus === "TRIAL" ? "Record payment and start subscription" : "Record payment and renew subscription"}</AlertDialogTitle>
              <AlertDialogDescription>
                Enter payment already received. This records the payment and starts or extends the subscription by one calendar month. It does not charge the hospital or reactivate a suspended/deactivated account.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="my-4 grid gap-3">
              <div className="grid gap-1.5">
                <label htmlFor="payment-amount" className="text-sm font-medium">Amount received (INR)</label>
                <Input id="payment-amount" name="amount" type="number" min="0.01" max="99999999.99" step="0.01" required placeholder="e.g. 2500.00" />
              </div>
              <div className="grid gap-1.5">
                <label htmlFor="payment-method" className="text-sm font-medium">Payment method</label>
                <select id="payment-method" name="paymentMethod" required defaultValue="UPI" className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm">
                  <option value="UPI">UPI</option>
                  <option value="CASH">Cash</option>
                  <option value="BANK_TRANSFER">Bank transfer</option>
                  <option value="CARD">Card</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div className="grid gap-1.5">
                <label htmlFor="payment-reference" className="text-sm font-medium">Payment reference (optional)</label>
                <Input id="payment-reference" name="paymentReference" maxLength={120} placeholder="UPI transaction ID or receipt number" />
              </div>
              <div className="grid gap-1.5">
                <label htmlFor="payment-notes" className="text-sm font-medium">Notes (optional)</label>
                <Textarea id="payment-notes" name="notes" maxLength={500} rows={2} placeholder="Any useful payment or renewal details" />
              </div>
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel type="button" disabled={pending}>Cancel</AlertDialogCancel>
              <AlertDialogAction type="submit" disabled={pending}>
                {pending ? "Saving…" : "Record payment"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={expireOpen} onOpenChange={setExpireOpen}>
        <AlertDialogContent size="sm">
          <form onSubmit={submitExpiration}>
            <AlertDialogHeader>
              <AlertDialogTitle>Mark subscription expired?</AlertDialogTitle>
              <AlertDialogDescription>
                Staff dashboard access and WhatsApp operations will be blocked. This does not change the hospital account status. Record why the subscription is being expired.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="my-4 space-y-1.5">
              <label htmlFor="expire-reason" className="text-sm font-medium">Reason (required)</label>
              <Textarea id="expire-reason" name="reason" required minLength={3} maxLength={500} rows={3} placeholder="For example: payment not received for the current period" />
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel type="button" disabled={pending}>Cancel</AlertDialogCancel>
              <AlertDialogAction type="submit" disabled={pending} variant="destructive">
                {pending ? "Saving…" : "Mark expired"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
