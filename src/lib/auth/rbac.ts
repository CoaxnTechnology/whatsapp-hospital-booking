import { auth } from "@/lib/auth/auth";
import type { UserRole } from "@/generated/prisma/enums";

export class UnauthorizedError extends Error {
  constructor(message = "You are not signed in") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends Error {
  constructor(message = "You don't have permission to do that") {
    super(message);
    this.name = "ForbiddenError";
  }
}

/**
 * Loads the current session and asserts the caller's role is one of
 * `roles`. Call this at the top of every server action and route handler
 * that mutates or reads tenant data — UI-level hiding of buttons/links is
 * not access control, this is.
 */
export async function requireRole(...roles: UserRole[]) {
  const session = await auth();
  if (!session?.user) throw new UnauthorizedError();
  if (!roles.includes(session.user.role)) throw new ForbiddenError();
  return session.user;
}

/** Any authenticated hospital staff member (not Super Admin, not Patient). */
export async function requireHospitalStaff() {
  const user = await requireRole("HOSPITAL_ADMIN", "RECEPTIONIST");
  if (!user.hospitalId) throw new ForbiddenError("No hospital is associated with this account");
  return user as typeof user & { hospitalId: string };
}

export async function requireHospitalAdmin() {
  const user = await requireRole("HOSPITAL_ADMIN");
  if (!user.hospitalId) throw new ForbiddenError("No hospital is associated with this account");
  return user as typeof user & { hospitalId: string };
}

export async function requireSuperAdmin() {
  return requireRole("SUPER_ADMIN");
}
