import Link from "next/link";
import { Plus, Stethoscope, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToneBadge } from "@/components/dashboard/tone-badge";
import { requireHospitalAdmin } from "@/lib/auth/rbac";
import { listDoctorsPaginated } from "@/lib/services/doctor.service";
import { Pagination } from "@/components/ui/pagination";
import { AutoRefresh } from "@/components/dashboard/auto-refresh";

const PAGE_SIZE = 20;

export default async function DoctorsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const admin = await requireHospitalAdmin();
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const { items: doctors, total } = await listDoctorsPaginated(admin.hospitalId, { page, pageSize: PAGE_SIZE });

  return (
    <div className="space-y-6">
      <AutoRefresh intervalMs={20000} />
      <div className="flex flex-col items-stretch gap-4 rounded-xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Stethoscope className="size-5" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Doctors</h1>
            <p className="text-sm text-muted-foreground">
              {total} doctor{total === 1 ? "" : "s"} on staff
            </p>
          </div>
        </div>
        <Button
          size="lg"
          className="w-full sm:w-auto"
          render={
            <Link href="/dashboard/doctors/new">
              <Plus className="size-4" />
              Add Doctor
            </Link>
          }
        />
      </div>

      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Specialization</TableHead>
              <TableHead>Consultation</TableHead>
              <TableHead>Fee</TableHead>
              <TableHead>Schedule days</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {doctors.map((d) => (
              <TableRow key={d.id}>
                <TableCell className="font-medium">
                  <Link
                    href={`/dashboard/doctors/${d.id}`}
                    className="flex items-center gap-2 hover:text-primary hover:underline"
                  >
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Stethoscope className="size-3.5" />
                    </span>
                    {d.name}
                  </Link>
                </TableCell>
                <TableCell className="text-muted-foreground">{d.specialization}</TableCell>
                <TableCell>{d.consultationDuration} min</TableCell>
                <TableCell>{d.fee ? `₹${d.fee}` : "—"}</TableCell>
                <TableCell>
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="size-3.5 shrink-0 text-muted-foreground" />
                    {d.schedules.length}
                  </span>
                </TableCell>
                <TableCell>
                  <ToneBadge tone={d.status === "ACTIVE" ? "green" : "slate"}>{d.status}</ToneBadge>
                </TableCell>
              </TableRow>
            ))}
            {doctors.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  No doctors yet.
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
