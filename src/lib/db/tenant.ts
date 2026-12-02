import { prisma } from "@/lib/db/prisma";
import type { Prisma } from "@/generated/prisma/client";

type TenantClient = Prisma.TransactionClient;

/**
 * Runs `fn` inside a transaction with the Postgres session variable
 * `app.hospital_id` set via `set_config` (transaction-local, so it never
 * leaks across requests sharing the same pooled connection). Every
 * tenant-scoped table has a Row-Level Security policy keyed off this
 * setting — see prisma/migrations/20261126052703_init — so a bug that
 * forgets a `hospitalId` filter in application code still can't leak another
 * hospital's rows.
 *
 * This is the required path for all hospital-scoped reads/writes (dashboard,
 * doctors, appointments, the WhatsApp conversation engine, etc).
 */
export async function withTenant<T>(
  hospitalId: string,
  fn: (tx: TenantClient) => Promise<T>,
): Promise<T> {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT set_config('app.hospital_id', ${hospitalId}, true)`;
    return fn(tx);
  });
}

/**
 * Bypasses the tenant RLS policies for the narrow set of legitimate
 * cross-hospital operations: Super Admin hospital management, platform
 * metrics, cross-hospital WhatsApp monitoring, and looking up a user by
 * email during login (before their hospital is known). Every call site
 * using this helper should be reviewed — it is intentionally not the
 * default path.
 */
export async function withSuperAdminBypass<T>(
  fn: (tx: TenantClient) => Promise<T>,
): Promise<T> {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT set_config('app.bypass_rls', 'on', true)`;
    return fn(tx);
  });
}
