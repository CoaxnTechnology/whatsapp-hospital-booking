import Link from "next/link";
import { Plus, UsersRound, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ToneBadge } from "@/components/dashboard/tone-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireHospitalAdmin } from "@/lib/auth/rbac";
import { listHospitalUsersPaginated } from "@/lib/services/user.service";
import { Pagination } from "@/components/ui/pagination";
import { AutoRefresh } from "@/components/dashboard/auto-refresh";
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
      <AutoRefresh intervalMs={20000} />
      <div className="flex flex-col items-stretch gap-4 rounded-xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <UsersRound className="size-5" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Staff Users</h1>
            <p className="text-sm text-muted-foreground">
              {total} user{total === 1 ? "" : "s"} with dashboard access
            </p>
          </div>
        </div>
        <Button
          size="lg"
          className="w-full sm:w-auto"
          render={
            <Link href="/dashboard/users/new">
              <Plus className="size-4" />
              Add User
            </Link>
          }
        />
      </div>

      <div className="overflow-hidden rounded-xl border">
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
                <TableCell className="text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Mail className="size-3.5 shrink-0" />
                    {u.email}
                  </span>
                </TableCell>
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
      </div>

      <Pagination page={page} pageSize={PAGE_SIZE} total={total} />
    </div>
  );
}
