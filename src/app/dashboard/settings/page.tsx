import Link from "next/link";
import { ArrowRight, MessageCircle, MessageSquareText, ListPlus, Building2, CalendarDays, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ToneBadge, type Tone } from "@/components/dashboard/tone-badge";
import { requireHospitalAdmin } from "@/lib/auth/rbac";
import { getHospitalById } from "@/lib/services/hospital.service";
import { HospitalProfileForm } from "./hospital-profile-form";
import { LogoUploadForm } from "./logo-upload-form";

const HOSPITAL_STATUS_TONE: Record<string, Tone> = {
  ACTIVE: "green",
  SUSPENDED: "amber",
  DEACTIVATED: "slate",
};

const SUBSCRIPTION_TONE: Record<string, Tone> = {
  TRIAL: "blue",
  ACTIVE: "green",
  SUSPENDED: "rose",
};

export default async function HospitalSettingsPage() {
  const admin = await requireHospitalAdmin();
  const hospital = await getHospitalById(admin.hospitalId);
  if (!hospital) return null;

  const connected = hospital.whatsappAccount?.status === "CONNECTED";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Hospital Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your hospital&apos;s profile and integrations.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Logo</CardTitle>
            </CardHeader>
            <CardContent>
              <LogoUploadForm logoUrl={hospital.logoUrl} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <HospitalProfileForm hospital={hospital} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="bg-gradient-to-br from-primary/5 to-transparent">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Building2 className="size-4 text-primary" />
                Account overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <ShieldCheck className="size-4" />
                  Status
                </span>
                <ToneBadge tone={HOSPITAL_STATUS_TONE[hospital.status] ?? "slate"}>{hospital.status}</ToneBadge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Subscription</span>
                <ToneBadge tone={SUBSCRIPTION_TONE[hospital.subscriptionStatus] ?? "slate"}>
                  {hospital.subscriptionStatus}
                </ToneBadge>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <CalendarDays className="size-4" />
                  Member since
                </span>
                <span className="font-medium">
                  {new Date(hospital.createdAt).toLocaleDateString(undefined, { month: "short", year: "numeric" })}
                </span>
              </div>
            </CardContent>
          </Card>

          <Link
            href="/dashboard/settings/whatsapp"
            className="group flex items-center gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10 transition-all hover:-translate-y-0.5 hover:shadow-md hover:ring-primary/30"
          >
            <span
              className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${
                connected
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "bg-slate-500/10 text-slate-600 dark:text-slate-400"
              }`}
            >
              <MessageCircle className="size-4.5" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-medium">WhatsApp Connection</p>
              <p className="text-xs text-muted-foreground">
                {connected ? `Connected · ${hospital.whatsappAccount?.phoneNumber}` : "Not connected yet"}
              </p>
            </div>
            <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
          </Link>

          <Link
            href="/dashboard/settings/message-templates"
            className="group flex items-center gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10 transition-all hover:-translate-y-0.5 hover:shadow-md hover:ring-primary/30"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <MessageSquareText className="size-4.5" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-medium">Message Wording</p>
              <p className="text-xs text-muted-foreground">Customize what the WhatsApp bot says to patients</p>
            </div>
            <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
          </Link>

          <Link
            href="/dashboard/settings/custom-menu"
            className="group flex items-center gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10 transition-all hover:-translate-y-0.5 hover:shadow-md hover:ring-primary/30"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400">
              <ListPlus className="size-4.5" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-medium">Custom Menu Items</p>
              <p className="text-xs text-muted-foreground">Add your own extra WhatsApp menu buttons</p>
            </div>
            <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
