import Link from "next/link";
import { Search, Users, Phone, CalendarCheck2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { requireHospitalStaff } from "@/lib/auth/rbac";
import { listPatientsPaginated } from "@/lib/services/patient.service";
import { Pagination } from "@/components/ui/pagination";
import { AutoRefresh } from "@/components/dashboard/auto-refresh";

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
      <AutoRefresh intervalMs={20000} />
      <div className="flex items-center gap-3 rounded-xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-5">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <Users className="size-5" />
        </span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Patients</h1>
          <p className="text-sm text-muted-foreground">
            {total} patient{total === 1 ? "" : "s"} on record
          </p>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-3">
        <form className="relative max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="search" placeholder="Search by name or mobile" defaultValue={search ?? ""} className="pl-8" />
        </form>
      </div>

      <div className="overflow-hidden rounded-xl border">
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
                <TableCell className="text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Phone className="size-3.5 shrink-0" />
                    {p.mobileNumber}
                  </span>
                </TableCell>
                <TableCell>
                  {p.age ?? "—"} {p.gender ?? ""}
                </TableCell>
                <TableCell>
                  <span className="flex items-center gap-1.5">
                    <CalendarCheck2 className="size-3.5 shrink-0 text-muted-foreground" />
                    {p._count.appointments}
                  </span>
                </TableCell>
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
      </div>

      <Pagination page={page} pageSize={PAGE_SIZE} total={total} />
    </div>
  );
}
