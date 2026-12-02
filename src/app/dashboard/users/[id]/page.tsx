import { notFound } from "next/navigation";
import { CalendarDays, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ToneBadge, type Tone } from "@/components/dashboard/tone-badge";
import { requireHospitalAdmin } from "@/lib/auth/rbac";
import { listHospitalUsers } from "@/lib/services/user.service";
import { EditUserForm } from "./edit-user-form";

const STATUS_TONE: Record<string, Tone> = {
  ACTIVE: "green",
  INACTIVE: "slate",
};

const ROLE_TONE: Record<string, Tone> = {
  HOSPITAL_ADMIN: "blue",
  RECEPTIONIST: "slate",
};

export default async function EditHospitalUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = await requireHospitalAdmin();
  const users = await listHospitalUsers(admin.hospitalId);
  const user = users.find((u) => u.id === id);
  if (!user) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">{user.name}</h1>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Account details</CardTitle>
          </CardHeader>
          <CardContent>
            <EditUserForm user={user} />
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-primary/5 to-transparent">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="size-4 text-primary" />
              Account overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Role</span>
              <ToneBadge tone={ROLE_TONE[user.role] ?? "slate"}>{user.role.replace("_", " ")}</ToneBadge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Status</span>
              <ToneBadge tone={STATUS_TONE[user.status] ?? "slate"}>{user.status}</ToneBadge>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-muted-foreground">
                <CalendarDays className="size-4" />
                Member since
              </span>
              <span className="font-medium">
                {new Date(user.createdAt).toLocaleDateString(undefined, { month: "short", year: "numeric" })}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
