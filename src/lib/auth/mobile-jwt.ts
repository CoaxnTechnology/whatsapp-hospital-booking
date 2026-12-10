import { SignJWT, jwtVerify } from "jose";
import type { UserRole } from "@/generated/prisma/enums";

export type MobileTokenPayload = {
  sub: string;
  role: UserRole;
  hospitalId: string | null;
  hospitalName: string | null;
  email: string;
  name: string;
};

function getSecretKey() {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error("NEXTAUTH_SECRET is not set");
  return new TextEncoder().encode(secret);
}

export async function signMobileToken(payload: MobileTokenPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getSecretKey());
}

export async function verifyMobileToken(token: string): Promise<MobileTokenPayload> {
  const { payload } = await jwtVerify(token, getSecretKey());
  return payload as unknown as MobileTokenPayload;
}
