import type { NextAuthConfig } from "next-auth";

// Edge-safe slice of the NextAuth config: callbacks only, no providers.
// `middleware.ts` runs on the Edge runtime and can't load bcryptjs/Prisma
// (Node APIs), so it imports this instead of the full config in auth.ts,
// which adds the Credentials provider on top of this for the Node-runtime
// route handler and server components.
export const authConfig: NextAuthConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.hospitalId = user.hospitalId;
        token.hospitalName = user.hospitalName;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.sub!;
      session.user.role = token.role;
      session.user.hospitalId = token.hospitalId;
      session.user.hospitalName = token.hospitalName;
      return session;
    },
  },
  providers: [],
};
