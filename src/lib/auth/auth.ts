import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { withSuperAdminBypass } from "@/lib/db/tenant";
import { loginSchema } from "@/lib/validation/auth.schema";
import { authConfig } from "@/lib/auth/auth.config";
import { isHospitalOperational } from "@/lib/services/hospital-access";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(raw) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        // Looking a user up by email alone is inherently cross-hospital (we
        // don't know their hospital yet), so this is one of the few audited
        // call sites allowed to bypass tenant RLS. Read-only.
        const user = await withSuperAdminBypass((tx) =>
          tx.user.findUnique({
            where: { email: email.toLowerCase() },
            include: { hospital: true },
          }),
        );

        if (!user || user.status !== "ACTIVE") return null;
        if (user.role !== "SUPER_ADMIN" && (!user.hospital || !isHospitalOperational(user.hospital))) return null;

        const passwordMatches = await bcrypt.compare(password, user.passwordHash);
        if (!passwordMatches) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          hospitalId: user.hospitalId,
          hospitalName: user.hospital?.name ?? null,
        };
      },
    }),
  ],
});
