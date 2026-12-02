import Link from "next/link";
import { Plus, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToneBadge, type Tone } from "@/components/dashboard/tone-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listHospitalsPaginated } from "@/lib/services/hospital.service";
import { Pagination } from "@/components/ui/pagination";
import { HospitalStatusActions } from "./hospital-status-actions";

const statusTone: Record<string, Tone> = {
  ACTIVE: "green",
  SUSPENDED: "amber",
  DEACTIVATED: "rose",
};

const PAGE_SIZE = 20;

export default async function HospitalsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const { items: hospitals, total } = await listHospitalsPaginated({ page, pageSize: PAGE_SIZE });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Hospitals</h1>
          <p className="text-sm text-muted-foreground">
            {total} hospital{total === 1 ? "" : "s"} on the platform
          </p>
        </div>
        <Button render={<Link href="/super-admin/hospitals/new"><Plus className="size-4" />Add Hospital</Link>} />
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Doctors</TableHead>
            <TableHead>Appointments</TableHead>
            <TableHead>WhatsApp</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {hospitals.map((h) => (
            <TableRow key={h.id}>
              <TableCell className="font-medium">
                <Link
                  href={`/super-admin/hospitals/${h.id}`}
                  className="flex items-center gap-2 hover:text-primary hover:underline"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Building2 className="size-3.5" />
                  </span>
                  {h.name}
                </Link>
              </TableCell>
              <TableCell className="text-muted-foreground">{h.email ?? h.phone ?? "—"}</TableCell>
              <TableCell>{h._count.doctors}</TableCell>
              <TableCell>{h._count.appointments}</TableCell>
              <TableCell>
                <ToneBadge tone={h.whatsappAccount?.status === "CONNECTED" ? "green" : "slate"}>
                  {h.whatsappAccount?.status ?? "NOT_CONNECTED"}
                </ToneBadge>
              </TableCell>
              <TableCell>
                <ToneBadge tone={statusTone[h.status]}>{h.status}</ToneBadge>
              </TableCell>
              <TableCell className="text-right">
                <HospitalStatusActions hospitalId={h.id} currentStatus={h.status} />
              </TableCell>
            </TableRow>
          ))}
          {hospitals.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                No hospitals yet.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <Pagination page={page} pageSize={PAGE_SIZE} total={total} />
    </div>
  );
}
