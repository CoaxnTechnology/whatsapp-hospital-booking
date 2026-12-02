import type { UserRole } from "@/generated/prisma/enums";
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    role: UserRole;
    hospitalId: string | null;
    hospitalName: string | null;
  }

  interface Session {
    user: {
      id: string;
      role: UserRole;
      hospitalId: string | null;
      hospitalName: string | null;
    } & DefaultSession["user"];
  }
}

// "next-auth/jwt" only re-exports ("export * from") @auth/core/jwt's JWT
// interface, so augmenting it there wouldn't merge with the real
// declaration — it has to target the module that actually declares it.
declare module "@auth/core/jwt" {
  interface JWT {
    role: UserRole;
    hospitalId: string | null;
    hospitalName: string | null;
  }
}
