import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireHospitalAdmin } from "@/lib/auth/rbac";
import { getHospitalById } from "@/lib/services/hospital.service";
import { HospitalProfileForm } from "./hospital-profile-form";

export default async function HospitalSettingsPage() {
  const admin = await requireHospitalAdmin();
  const hospital = await getHospitalById(admin.hospitalId);
  if (!hospital) return null;

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Hospital Settings</h1>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <HospitalProfileForm hospital={hospital} />
        </CardContent>
      </Card>
      <Link
        href="/dashboard/settings/whatsapp"
        className="group flex items-center gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10 transition-colors hover:ring-primary/30"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <MessageCircle className="size-4.5" />
        </span>
        <div className="flex-1">
          <p className="text-sm font-medium">WhatsApp Connection</p>
          <p className="text-xs text-muted-foreground">Manage this hospital&apos;s WhatsApp account connection</p>
        </div>
        <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}
