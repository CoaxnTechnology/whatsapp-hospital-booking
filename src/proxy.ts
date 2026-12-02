import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth/auth.config";

// Separate from the full config in auth.ts (which adds the Credentials
// provider): this file is the one keeping only callbacks, no bcrypt/Prisma,
// so route guarding here stays independent of the Node-only auth module.
const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const user = req.auth?.user;

  const isLoginPage = pathname === "/login";
  const isSuperAdminArea = pathname.startsWith("/super-admin");
  const isHospitalArea = pathname.startsWith("/dashboard");

  if (!user) {
    if (isSuperAdminArea || isHospitalArea) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // Already signed in: keep people out of the login page and out of the
  // other role's area.
  if (isLoginPage) {
    return NextResponse.redirect(
      new URL(user.role === "SUPER_ADMIN" ? "/super-admin" : "/dashboard", req.url),
    );
  }
  if (isSuperAdminArea && user.role !== "SUPER_ADMIN") {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }
  if (isHospitalArea && user.role === "SUPER_ADMIN") {
    return NextResponse.redirect(new URL("/super-admin", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/super-admin/:path*", "/dashboard/:path*", "/login"],
};
