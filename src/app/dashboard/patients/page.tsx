import Link from "next/link";
import { Search } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { requireHospitalStaff } from "@/lib/auth/rbac";
import { listPatientsPaginated } from "@/lib/services/patient.service";
import { Pagination } from "@/components/ui/pagination";

const PAGE_SIZE = 20;

export default async function PatientsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; page?: string }>;
}) {
  const staff = await requireHospitalStaff();
  const { search, page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const { items: patients, total } = await listPatientsPaginated(staff.hospitalId, {
    search,
    page,
    pageSize: PAGE_SIZE,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Patients</h1>
        <p className="text-sm text-muted-foreground">
          {total} patient{total === 1 ? "" : "s"} on record
        </p>
      </div>

      <form className="relative max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input name="search" placeholder="Search by name or mobile" defaultValue={search ?? ""} className="pl-8" />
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
                <Link href={`/dashboard/patients/${p.id}`} className="hover:text-primary hover:underline">
                  {p.name}
                </Link>
              </TableCell>
              <TableCell className="text-muted-foreground">{p.mobileNumber}</TableCell>
              <TableCell>
                {p.age ?? "—"} {p.gender ?? ""}
              </TableCell>
              <TableCell>{p._count.appointments}</TableCell>
            </TableRow>
          ))}
          {patients.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                No patients found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <Pagination page={page} pageSize={PAGE_SIZE} total={total} />
    </div>
  );
}
