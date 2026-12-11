import { notFound } from "next/navigation";
import { CalendarDays, MessageCircle, ShieldCheck, Clock3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ToneBadge, type Tone } from "@/components/dashboard/tone-badge";
import { getHospitalById, listHospitalLifecycleEvents } from "@/lib/services/hospital.service";
import { getEffectiveSubscriptionStatus, isHospitalOperational } from "@/lib/services/hospital-access";
import { HospitalLogo } from "@/components/dashboard/hospital-logo";
import { EditHospitalForm } from "./edit-hospital-form";
import { HospitalStatusActions } from "../hospital-status-actions";
import { SubscriptionActions } from "../subscription-actions";
import { HospitalLifecycleHistory } from "./hospital-lifecycle-history";

const statusTone: Record<string, Tone> = {
  ACTIVE: "green",
  SUSPENDED: "amber",
  DEACTIVATED: "rose",
};

const subscriptionTone: Record<string, Tone> = {
  TRIAL: "blue",
  ACTIVE: "green",
  EXPIRED: "rose",
  SUSPENDED: "rose",
};

function formatRelativeDays(date: Date): string {
  const days = Math.ceil((date.getTime() - Date.now()) / 86_400_000);
  if (days > 0) return `${days} day${days === 1 ? "" : "s"} left`;
  if (days === 0) return "today";
  return `${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"} overdue`;
}

export default async function HospitalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const hospital = await getHospitalById(id);
  if (!hospital) notFound();
  const lifecycleEvents = await listHospitalLifecycleEvents(id);
  const effectiveSubscriptionStatus = getEffectiveSubscriptionStatus(hospital);
  const accessOperational = isHospitalOperational(hospital);

  const connected = hospital.whatsappAccount?.status === "CONNECTED";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <HospitalLogo logoUrl={hospital.logoUrl} size={44} className="shrink-0" />
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight break-words">{hospital.name}</h1>
            <ToneBadge tone={statusTone[hospital.status]} className="mt-1.5">
              {hospital.status}
            </ToneBadge>
          </div>
        </div>
        <div className="shrink-0 self-start sm:self-auto">
          <HospitalStatusActions hospitalId={hospital.id} currentStatus={hospital.status} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Hospital profile</CardTitle>
          </CardHeader>
          <CardContent>
            <EditHospitalForm hospital={hospital} />
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="bg-gradient-to-br from-primary/5 to-transparent">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="size-4 text-primary" />
                Account overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <span className="text-muted-foreground">Status</span>
                <ToneBadge tone={statusTone[hospital.status] ?? "slate"}>{hospital.status}</ToneBadge>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <span className="text-muted-foreground">Subscription</span>
                <ToneBadge tone={subscriptionTone[effectiveSubscriptionStatus] ?? "slate"}>
                  {effectiveSubscriptionStatus}{effectiveSubscriptionStatus === "EXPIRED" && hospital.subscriptionStatus !== "EXPIRED" ? " · DATE PASSED" : ""}
                </ToneBadge>
              </div>
              {hospital.subscriptionStatus === "TRIAL" && hospital.trialEndsAt && (
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Clock3 className="size-4" />
                    Trial ends
                  </span>
                  <span className="font-medium">
                    {new Date(hospital.trialEndsAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}{" "}
                    <span className="text-muted-foreground">({formatRelativeDays(new Date(hospital.trialEndsAt))})</span>
                  </span>
                </div>
              )}
              {hospital.subscriptionStatus !== "TRIAL" && hospital.subscriptionEndsAt && (
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Clock3 className="size-4" />
                    {effectiveSubscriptionStatus === "ACTIVE" ? "Renews/expires" : "Period ended"}
                  </span>
                  <span className="font-medium">
                    {new Date(hospital.subscriptionEndsAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}{" "}
                    <span className="text-muted-foreground">({formatRelativeDays(new Date(hospital.subscriptionEndsAt))})</span>
                  </span>
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <span className="text-muted-foreground">Service access</span>
                <ToneBadge tone={accessOperational ? "green" : "rose"}>{accessOperational ? "AVAILABLE" : "BLOCKED"}</ToneBadge>
              </div>
              {!accessOperational && (
                <p className="rounded-lg bg-destructive/5 p-3 text-xs text-muted-foreground">
                  {hospital.status !== "ACTIVE"
                    ? `Account is ${hospital.status.toLowerCase()}. Renewing payment does not reactivate the account.`
                    : "Subscription is expired or suspended. Record a payment to renew service."}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <CalendarDays className="size-4" />
                  Created
                </span>
                <span className="font-medium">
                  {new Date(hospital.createdAt).toLocaleDateString(undefined, { month: "short", year: "numeric" })}
                </span>
              </div>
              <div className="border-t pt-4">
                <SubscriptionActions hospitalId={hospital.id} subscriptionStatus={hospital.subscriptionStatus} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <MessageCircle className="size-4 text-primary" />
                WhatsApp connection
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <span className="text-muted-foreground">Status</span>
                <ToneBadge tone={connected ? "green" : "slate"}>
                  {hospital.whatsappAccount?.status ?? "NOT_CONNECTED"}
                </ToneBadge>
              </div>
              <p className="text-muted-foreground">
                {hospital.whatsappAccount?.phoneNumber
                  ? `Number: ${hospital.whatsappAccount.phoneNumber}`
                  : "This hospital hasn't connected a WhatsApp number yet. For now, test the booking flow via the WhatsApp Simulator."}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
      <HospitalLifecycleHistory events={lifecycleEvents} />
    </div>
  );
}
