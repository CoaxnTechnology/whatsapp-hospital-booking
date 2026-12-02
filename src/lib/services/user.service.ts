import bcrypt from "bcryptjs";
import { withTenant } from "@/lib/db/tenant";
import type { HospitalUserInput } from "@/lib/validation/user.schema";

export async function listHospitalUsers(hospitalId: string) {
  return withTenant(hospitalId, (tx) =>
    tx.user.findMany({ where: { hospitalId }, orderBy: { createdAt: "asc" } }),
  );
}

export async function listHospitalUsersPaginated(
  hospitalId: string,
  options: { page?: number; pageSize?: number } = {},
) {
  const page = Math.max(1, options.page ?? 1);
  const pageSize = options.pageSize ?? 20;

  return withTenant(hospitalId, async (tx) => {
    const [items, total] = await Promise.all([
      tx.user.findMany({
        where: { hospitalId },
        orderBy: { createdAt: "asc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      tx.user.count({ where: { hospitalId } }),
    ]);
    return { items, total, page, pageSize };
  });
}

export async function createHospitalUser(hospitalId: string, input: HospitalUserInput) {
  if (!input.password) throw new Error("Password is required for a new user");
  const passwordHash = await bcrypt.hash(input.password, 10);
  return withTenant(hospitalId, (tx) =>
    tx.user.create({
      data: {
        hospitalId,
        name: input.name,
        email: input.email.toLowerCase(),
        role: input.role,
        passwordHash,
      },
    }),
  );
}

export async function updateHospitalUser(hospitalId: string, userId: string, input: HospitalUserInput) {
  return withTenant(hospitalId, async (tx) => {
    const data: { name: string; email: string; role: typeof input.role; passwordHash?: string } = {
      name: input.name,
      email: input.email.toLowerCase(),
      role: input.role,
    };
    if (input.password) {
      data.passwordHash = await bcrypt.hash(input.password, 10);
    }
    return tx.user.update({ where: { id: userId }, data });
  });
}

export async function setHospitalUserStatus(
  hospitalId: string,
  userId: string,
  status: "ACTIVE" | "INACTIVE",
) {
  return withTenant(hospitalId, (tx) => tx.user.update({ where: { id: userId }, data: { status } }));
}
