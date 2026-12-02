import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireHospitalAdmin } from "@/lib/auth/rbac";
import { listHospitalUsers } from "@/lib/services/user.service";
import { EditUserForm } from "./edit-user-form";

export default async function EditHospitalUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = await requireHospitalAdmin();
  const users = await listHospitalUsers(admin.hospitalId);
  const user = users.find((u) => u.id === id);
  if (!user) notFound();

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">{user.name}</h1>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account details</CardTitle>
        </CardHeader>
        <CardContent>
          <EditUserForm user={user} />
        </CardContent>
      </Card>
    </div>
  );
}
