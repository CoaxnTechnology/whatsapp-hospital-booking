import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireHospitalAdmin } from "@/lib/auth/rbac";
import { listHospitalUsers } from "@/lib/services/user.service";
import { UserStatusToggle } from "./user-status-toggle";

export default async function HospitalUsersPage() {
  const admin = await requireHospitalAdmin();
  const users = await listHospitalUsers(admin.hospitalId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Staff Users</h1>
        <Button render={<Link href="/dashboard/users/new">Add User</Link>} />
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((u) => (
            <TableRow key={u.id}>
              <TableCell className="font-medium">
                <Link href={`/dashboard/users/${u.id}`} className="hover:underline">
                  {u.name}
                </Link>
              </TableCell>
              <TableCell>{u.email}</TableCell>
              <TableCell>
                <Badge variant="secondary">{u.role.replace("_", " ")}</Badge>
              </TableCell>
              <TableCell>
                <Badge variant={u.status === "ACTIVE" ? "default" : "secondary"}>{u.status}</Badge>
              </TableCell>
              <TableCell className="text-right">
                <UserStatusToggle userId={u.id} status={u.status} disabled={u.id === admin.id} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
