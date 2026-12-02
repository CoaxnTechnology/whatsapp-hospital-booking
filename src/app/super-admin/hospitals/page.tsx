import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listHospitals } from "@/lib/services/hospital.service";
import { HospitalStatusActions } from "./hospital-status-actions";

const statusVariant = {
  ACTIVE: "default",
  SUSPENDED: "secondary",
  DEACTIVATED: "destructive",
} as const;

export default async function HospitalsPage() {
  const hospitals = await listHospitals();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Hospitals</h1>
        <Button render={<Link href="/super-admin/hospitals/new">Add Hospital</Link>} />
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
                <Link href={`/super-admin/hospitals/${h.id}`} className="hover:underline">
                  {h.name}
                </Link>
              </TableCell>
              <TableCell>{h.email ?? h.phone ?? "—"}</TableCell>
              <TableCell>{h._count.doctors}</TableCell>
              <TableCell>{h._count.appointments}</TableCell>
              <TableCell>
                <Badge variant={h.whatsappAccount?.status === "CONNECTED" ? "default" : "secondary"}>
                  {h.whatsappAccount?.status ?? "NOT_CONNECTED"}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant={statusVariant[h.status]}>{h.status}</Badge>
              </TableCell>
              <TableCell className="text-right">
                <HospitalStatusActions hospitalId={h.id} currentStatus={h.status} />
              </TableCell>
            </TableRow>
          ))}
          {hospitals.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-muted-foreground">
                No hospitals yet.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
