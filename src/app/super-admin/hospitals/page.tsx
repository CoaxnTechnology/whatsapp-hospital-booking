import Link from "next/link";
import { Plus, Building2, Mail, Phone, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToneBadge, type Tone } from "@/components/dashboard/tone-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listHospitalsPaginated } from "@/lib/services/hospital.service";
import { Pagination } from "@/components/ui/pagination";
import { AutoRefresh } from "@/components/dashboard/auto-refresh";
import { HospitalStatusActions } from "./hospital-status-actions";
import { getEffectiveSubscriptionStatus, isHospitalOperational } from "@/lib/services/hospital-access";
import { HospitalLogo } from "@/components/dashboard/hospital-logo";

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

const PAGE_SIZE = 20;

function formatRelativeDays(date: Date | null) {
  if (!date) return null;
  const days = Math.ceil((date.getTime() - Date.now()) / 86_400_000);
  if (days > 0) return `${days} day${days === 1 ? "" : "s"} left`;
  if (days === 0) return "due today";
  const overdue = Math.abs(days);
  return `${overdue} day${overdue === 1 ? "" : "s"} overdue`;
}

export default async function HospitalsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const { items: hospitalRows, total, attentionCount } = await listHospitalsPaginated({ page, pageSize: PAGE_SIZE });
  const hospitals = hospitalRows.map((hospital) => ({
    ...hospital,
    effectiveSubscriptionStatus: getEffectiveSubscriptionStatus(hospital),
    accessOperational: isHospitalOperational(hospital),
    periodEndAt: hospital.subscriptionStatus === "TRIAL" ? hospital.trialEndsAt : hospital.subscriptionEndsAt,
  }));

  return (
    <div className="space-y-6">
      <AutoRefresh intervalMs={20000} />
      <div className="flex flex-col items-stretch gap-4 rounded-xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Building2 className="size-5" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Hospitals</h1>
            <p className="text-sm text-muted-foreground">
              {total} hospital{total === 1 ? "" : "s"} on the platform
            </p>
          </div>
        </div>
        <Button
          size="lg"
          className="w-full sm:w-auto"
          render={
            <Link href="/super-admin/hospitals/new">
              <Plus className="size-4" />
              Add Hospital
            </Link>
          }
        />
      </div>

      {attentionCount > 0 && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-400">
          <AlertTriangle className="size-4 shrink-0" />
          {attentionCount} hospital{attentionCount === 1 ? "" : "s"} need{attentionCount === 1 ? "s" : ""} billing attention — expired, or due within 3 days. Sorted to the top below.
        </div>
      )}

      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Hospital</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Doctors</TableHead>
              <TableHead>Appointments</TableHead>
              <TableHead>WhatsApp</TableHead>
              <TableHead>Subscription</TableHead>
              <TableHead>Period ends</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Service access</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {hospitals.map((h) => (
              <TableRow
                key={h.id}
                className={
                  h.needsAttentionPriority === 0
                    ? "border-l-2 border-l-rose-500 bg-rose-50/50 dark:bg-rose-950/10"
                    : h.needsAttentionPriority === 1
                      ? "border-l-2 border-l-amber-500 bg-amber-50/50 dark:bg-amber-950/10"
                      : undefined
                }
              >
                <TableCell className="font-medium">
                  <Link
                    href={`/super-admin/hospitals/${h.id}`}
                    className="flex items-center gap-2 hover:text-primary hover:underline"
                  >
                    <HospitalLogo logoUrl={h.logoUrl} size={28} />
                    {h.name}
                    {h.needsAttentionPriority < 2 && (
                      <AlertTriangle className={`size-3.5 shrink-0 ${h.needsAttentionPriority === 0 ? "text-rose-500" : "text-amber-500"}`} />
                    )}
                  </Link>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {h.email ? (
                    <span className="flex items-center gap-1.5">
                      <Mail className="size-3.5 shrink-0" />
                      {h.email}
                    </span>
                  ) : h.phone ? (
                    <span className="flex items-center gap-1.5">
                      <Phone className="size-3.5 shrink-0" />
                      {h.phone}
                    </span>
                  ) : (
                    "—"
                  )}
                </TableCell>
                <TableCell>{h._count.doctors}</TableCell>
                <TableCell>{h._count.appointments}</TableCell>
                <TableCell>
                  <ToneBadge tone={h.whatsappAccount?.status === "CONNECTED" ? "green" : "slate"}>
                    {h.whatsappAccount?.status ?? "NOT_CONNECTED"}
                  </ToneBadge>
                </TableCell>
                <TableCell>
                  <ToneBadge tone={subscriptionTone[h.effectiveSubscriptionStatus] ?? "slate"}>
                    {h.effectiveSubscriptionStatus}{h.effectiveSubscriptionStatus === "EXPIRED" && h.subscriptionStatus !== "EXPIRED" ? " · DATE PASSED" : ""}
                  </ToneBadge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {h.periodEndAt
                    ? <>
                        {h.periodEndAt.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}
                        <span className="ml-1">({formatRelativeDays(h.periodEndAt)})</span>
                      </>
                    : "—"}
                </TableCell>
                <TableCell>
                  <ToneBadge tone={statusTone[h.status]}>{h.status}</ToneBadge>
                </TableCell>
                <TableCell>
                  <ToneBadge tone={h.accessOperational ? "green" : "rose"}>{h.accessOperational ? "AVAILABLE" : "BLOCKED"}</ToneBadge>
                </TableCell>
                <TableCell className="text-right">
                  <HospitalStatusActions hospitalId={h.id} currentStatus={h.status} />
                </TableCell>
              </TableRow>
            ))}
            {hospitals.length === 0 && (
              <TableRow>
                <TableCell colSpan={10} className="h-24 text-center text-muted-foreground">
                  No hospitals yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Pagination page={page} pageSize={PAGE_SIZE} total={total} />
    </div>
  );
}
