import { prisma } from "@/lib/prisma";
import {
  clientIpFrom,
  isRateLimited,
  recordLoginResult,
} from "@/lib/rate-limit";
import { loginSchema, normalizeUsername } from "@/lib/validators/auth";
import { verify } from "@node-rs/argon2";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "./auth.config";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { username: {}, password: {} },
      async authorize(credentials, request) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const username = normalizeUsername(parsed.data.username);
        const ip = clientIpFrom(request.headers);

        // Dijaga di sini (bukan hanya di form) supaya endpoint /api/auth juga terlindungi
        if (await isRateLimited(username, ip)) return null;

        const user = await prisma.user.findUnique({ where: { username } });
        const ok =
          !!user &&
          user.isActive &&
          (await verify(user.passwordHash, parsed.data.password).catch(
            () => false,
          ));

        await recordLoginResult(username, ip, ok);
        if (!ok || !user) return null;

        const result = { id: user.id, name: user.name, role: user.role };
        return result;
      },
    }),
  ],
});
