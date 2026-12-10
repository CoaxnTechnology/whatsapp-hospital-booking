import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { loginSchema } from "@/lib/validation/auth.schema";
import { withSuperAdminBypass } from "@/lib/db/tenant";
import { isHospitalOperational } from "@/lib/services/hospital-access";
import { signMobileToken } from "@/lib/auth/mobile-jwt";
import { errorResponse } from "@/app/api/mobile/_lib/respond";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = loginSchema.parse(body);

    // Same cross-tenant lookup as the web login (we don't know the hospital
    // until we've found the user) — see src/lib/auth/auth.ts authorize().
    const user = await withSuperAdminBypass((tx) =>
      tx.user.findUnique({
        where: { email: email.toLowerCase() },
        include: { hospital: true },
      }),
    );

    if (!user || user.status !== "ACTIVE") {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }
    if (user.role !== "SUPER_ADMIN" && (!user.hospital || !isHospitalOperational(user.hospital))) {
      return NextResponse.json({ error: "Hospital access is suspended or its subscription has expired" }, { status: 403 });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const hospitalName = user.hospital?.name ?? null;
    const token = await signMobileToken({
      sub: user.id,
      role: user.role,
      hospitalId: user.hospitalId,
      hospitalName,
      email: user.email,
      name: user.name,
    });

    return NextResponse.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        hospitalId: user.hospitalId,
        hospitalName,
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
