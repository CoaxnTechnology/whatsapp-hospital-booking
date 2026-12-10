import type { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { isHospitalOperational } from "@/lib/services/hospital-access";
import { verifyMobileToken, type MobileTokenPayload } from "@/lib/auth/mobile-jwt";
import { UnauthorizedError, ForbiddenError } from "@/lib/auth/rbac";
import type { UserRole } from "@/generated/prisma/enums";

export { UnauthorizedError, ForbiddenError };

/**
 * Mirrors `src/lib/auth/rbac.ts`'s session-based checks, but reads a
 * `Authorization: Bearer <token>` header instead of the NextAuth cookie
 * session — this is the only thing that differs; every downstream
 * service-layer call site expects the same `{ id, role, hospitalId,
 * hospitalName }` shape produced here.
 */
export async function getMobileUser(req: NextRequest): Promise<MobileTokenPayload> {
  const header = req.headers.get("authorization") ?? req.headers.get("Authorization");
  const token = header?.startsWith("Bearer ") ? header.slice("Bearer ".length) : null;
  if (!token) throw new UnauthorizedError();
  try {
    return await verifyMobileToken(token);
  } catch {
    throw new UnauthorizedError("Invalid or expired token");
  }
}

export async function requireMobileRole(req: NextRequest, ...roles: UserRole[]) {
  const user = await getMobileUser(req);
  if (!roles.includes(user.role)) throw new ForbiddenError();
  if ((user.role === "HOSPITAL_ADMIN" || user.role === "RECEPTIONIST") && user.hospitalId) {
    const hospital = await prisma.hospital.findUnique({
      where: { id: user.hospitalId },
      select: { status: true, subscriptionStatus: true, trialEndsAt: true, subscriptionEndsAt: true },
    });
    if (!hospital || !isHospitalOperational(hospital)) {
      throw new ForbiddenError("Hospital access is suspended or its subscription has expired");
    }
  }
  return user;
}

export async function requireMobileHospitalStaff(req: NextRequest) {
  const user = await requireMobileRole(req, "HOSPITAL_ADMIN", "RECEPTIONIST");
  if (!user.hospitalId) throw new ForbiddenError("No hospital is associated with this account");
  return user as typeof user & { hospitalId: string };
}

export async function requireMobileHospitalAdmin(req: NextRequest) {
  const user = await requireMobileRole(req, "HOSPITAL_ADMIN");
  if (!user.hospitalId) throw new ForbiddenError("No hospital is associated with this account");
  return user as typeof user & { hospitalId: string };
}

export async function requireMobileSuperAdmin(req: NextRequest) {
  return requireMobileRole(req, "SUPER_ADMIN");
}
