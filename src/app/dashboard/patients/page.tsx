import Link from "next/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { requireHospitalStaff } from "@/lib/auth/rbac";
import { listPatients } from "@/lib/services/patient.service";

export default async function PatientsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  const staff = await requireHospitalStaff();
  const { search } = await searchParams;
  const patients = await listPatients(staff.hospitalId, search);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Patients</h1>

      <form className="max-w-sm">
        <Input name="search" placeholder="Search by name or mobile" defaultValue={search ?? ""} />
      </form>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Mobile</TableHead>
            <TableHead>Age / Gender</TableHead>
            <TableHead>Appointments</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {patients.map((p) => (
            <TableRow key={p.id}>
              <TableCell className="font-medium">
                <Link href={`/dashboard/patients/${p.id}`} className="hover:underline">
                  {p.name}
                </Link>
              </TableCell>
              <TableCell>{p.mobileNumber}</TableCell>
              <TableCell>
                {p.age ?? "—"} {p.gender ?? ""}
              </TableCell>
              <TableCell>{p._count.appointments}</TableCell>
            </TableRow>
          ))}
          {patients.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">
                No patients found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
