import Link from "next/link";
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
      <h1 className="text-2xl font-semibold">Hospital Settings</h1>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <HospitalProfileForm hospital={hospital} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">WhatsApp Connection</CardTitle>
        </CardHeader>
        <CardContent>
          <Link href="/dashboard/settings/whatsapp" className="text-sm font-medium underline underline-offset-4">
            Manage WhatsApp account connection →
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
