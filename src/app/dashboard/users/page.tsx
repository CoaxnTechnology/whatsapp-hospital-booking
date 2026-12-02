import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ToneBadge } from "@/components/dashboard/tone-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireHospitalAdmin } from "@/lib/auth/rbac";
import { listHospitalUsersPaginated } from "@/lib/services/user.service";
import { Pagination } from "@/components/ui/pagination";
import { UserStatusToggle } from "./user-status-toggle";

const PAGE_SIZE = 20;

export default async function HospitalUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const admin = await requireHospitalAdmin();
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const { items: users, total } = await listHospitalUsersPaginated(admin.hospitalId, { page, pageSize: PAGE_SIZE });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Staff Users</h1>
          <p className="text-sm text-muted-foreground">
            {total} user{total === 1 ? "" : "s"} with dashboard access
          </p>
        </div>
        <Button render={<Link href="/dashboard/users/new"><Plus className="size-4" />Add User</Link>} />
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Active</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((u) => (
            <TableRow key={u.id}>
              <TableCell className="font-medium">
                <Link href={`/dashboard/users/${u.id}`} className="hover:text-primary hover:underline">
                  {u.name}
                </Link>
              </TableCell>
              <TableCell className="text-muted-foreground">{u.email}</TableCell>
              <TableCell>
                <Badge variant="secondary">{u.role.replace("_", " ")}</Badge>
              </TableCell>
              <TableCell>
                <ToneBadge tone={u.status === "ACTIVE" ? "green" : "slate"}>{u.status}</ToneBadge>
              </TableCell>
              <TableCell className="text-right">
                <UserStatusToggle userId={u.id} status={u.status} disabled={u.id === admin.id} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Pagination page={page} pageSize={PAGE_SIZE} total={total} />
    </div>
  );
}
