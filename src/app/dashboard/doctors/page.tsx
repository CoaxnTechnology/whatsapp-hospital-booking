import Link from "next/link";
import { Plus, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToneBadge } from "@/components/dashboard/tone-badge";
import { requireHospitalAdmin } from "@/lib/auth/rbac";
import { listDoctors } from "@/lib/services/doctor.service";

export default async function DoctorsPage() {
  const admin = await requireHospitalAdmin();
  const doctors = await listDoctors(admin.hospitalId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Doctors</h1>
          <p className="text-sm text-muted-foreground">
            {doctors.length} doctor{doctors.length === 1 ? "" : "s"} on staff
          </p>
        </div>
        <Button render={<Link href="/dashboard/doctors/new"><Plus className="size-4" />Add Doctor</Link>} />
      </div>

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
              <TableCell>{d.schedules.length}</TableCell>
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
  );
}
