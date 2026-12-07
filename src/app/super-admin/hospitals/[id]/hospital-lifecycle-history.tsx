import type { HospitalLifecycleEvent } from "@/generated/prisma/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const EVENT_LABEL: Record<HospitalLifecycleEvent["type"], string> = {
  SUBSCRIPTION_PAYMENT_RECORDED: "Payment recorded",
  SUBSCRIPTION_EXPIRED: "Subscription marked expired",
  ACCOUNT_STATUS_CHANGED: "Account status changed",
};

const METHOD_LABEL: Record<NonNullable<HospitalLifecycleEvent["paymentMethod"]>, string> = {
  CASH: "Cash",
  UPI: "UPI",
  BANK_TRANSFER: "Bank transfer",
  CARD: "Card",
  OTHER: "Other",
};

function formatDate(date: Date | null) {
  return date ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(date) : null;
}

export function HospitalLifecycleHistory({ events }: { events: HospitalLifecycleEvent[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Billing and access history</CardTitle>
        <CardDescription>Recent payment, expiry, suspension, deactivation, and reactivation records.</CardDescription>
      </CardHeader>
      <CardContent>
        {events.length === 0 ? (
          <p className="text-sm text-muted-foreground">No lifecycle events have been recorded yet.</p>
        ) : (
          <ol className="space-y-4">
            {events.map((event) => (
              <li key={event.id} className="border-l-2 border-border pl-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{EVENT_LABEL[event.type]}</span>
                  {event.type === "SUBSCRIPTION_PAYMENT_RECORDED" && (
                    <Badge variant="secondary">
                      {event.amount ? `₹${event.amount.toFixed(2)} · ` : ""}
                      {event.paymentMethod ? METHOD_LABEL[event.paymentMethod] : "Payment"}
                    </Badge>
                  )}
                  {event.type === "ACCOUNT_STATUS_CHANGED" && event.previousAccountStatus && event.accountStatus && (
                    <Badge variant="outline">{event.previousAccountStatus} → {event.accountStatus}</Badge>
                  )}
                </div>
                {event.type === "SUBSCRIPTION_PAYMENT_RECORDED" && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {event.previousSubscriptionStatus} → {event.subscriptionStatus}; period {formatDate(event.periodStartedAt)} to {formatDate(event.periodEndsAt)}
                    {event.paymentReference ? ` · Ref: ${event.paymentReference}` : ""}
                  </p>
                )}
                {event.reason && <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">{event.reason}</p>}
                <p className="mt-1 text-xs text-muted-foreground">
                  {formatDate(event.createdAt)} · {event.actorName} ({event.actorEmail})
                </p>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
