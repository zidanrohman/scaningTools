import type { NextAuthConfig } from "next-auth";
import { homeFor, isAdminOnlyPath, type Role } from "@/lib/permissions";

// Konfigurasi aman untuk edge (middleware): tanpa prisma dan argon2.
export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 }, // 30 hari
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const path = nextUrl.pathname;
      if (path === "/login") return true;
      const user = auth?.user as { role?: Role } | undefined;
      if (!user) return false; // diarahkan ke /login
      if (isAdminOnlyPath(path) && user.role !== "ADMIN") {
        return Response.redirect(new URL(homeFor(user.role ?? "STAFF"), nextUrl));
      }
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role: Role }).role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) Object.assign(session.user, { id: token.id, role: token.role });
      return session;
    },
  },
} satisfies NextAuthConfig;
