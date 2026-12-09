import { requireHospitalAdmin } from "@/lib/auth/rbac";
import { NewUserForm } from "./new-user-form";

export default async function NewHospitalUserPage() {
  await requireHospitalAdmin();
  return <NewUserForm />;
}
