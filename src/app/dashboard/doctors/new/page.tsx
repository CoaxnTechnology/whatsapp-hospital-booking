import { requireHospitalAdmin } from "@/lib/auth/rbac";
import { NewDoctorForm } from "./new-doctor-form";

export default async function NewDoctorPage() {
  await requireHospitalAdmin();
  return <NewDoctorForm />;
}
