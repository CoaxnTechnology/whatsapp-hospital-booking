import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireHospitalAdmin } from "@/lib/auth/rbac";
import { listDoctors } from "@/lib/services/doctor.service";

export default async function DoctorsPage() {
  const admin = await requireHospitalAdmin();
  const doctors = await listDoctors(admin.hospitalId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Doctors</h1>
        <Button render={<Link href="/dashboard/doctors/new">Add Doctor</Link>} />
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
                <Link href={`/dashboard/doctors/${d.id}`} className="hover:underline">
                  {d.name}
                </Link>
              </TableCell>
              <TableCell>{d.specialization}</TableCell>
              <TableCell>{d.consultationDuration} min</TableCell>
              <TableCell>{d.fee ? `₹${d.fee}` : "—"}</TableCell>
              <TableCell>{d.schedules.length}</TableCell>
              <TableCell>
                <Badge variant={d.status === "ACTIVE" ? "default" : "secondary"}>{d.status}</Badge>
              </TableCell>
            </TableRow>
          ))}
          {doctors.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground">
                No doctors yet.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
