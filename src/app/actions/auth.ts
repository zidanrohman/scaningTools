"use server";

import { headers } from "next/headers";
import { AuthError } from "next-auth";
import { verify } from "@node-rs/argon2";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { loginSchema, normalizeUsername } from "@/lib/validators/auth";
import { clientIpFrom, isRateLimited, recordLoginResult } from "@/lib/rate-limit";
import type { ActionResult } from "@/lib/types";

const MSG_INVALID = "Username atau password salah";
const MSG_DISABLED = "Akun Anda dinonaktifkan. Hubungi admin untuk mengaktifkannya kembali.";

export async function loginAction(input: unknown): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Username dan password wajib diisi" };

  const username: string = normalizeUsername(parsed.data.username);
  const ip: string = clientIpFrom(await headers());
  if (await isRateLimited(username, ip)) {
    return { ok: false, error: "Terlalu banyak percobaan gagal. Coba lagi dalam 15 menit." };
  }

  // Akun nonaktif: beri tahu HANYA jika password benar, agar username tidak bisa ditebak orang lain.
  const existing = await prisma.user.findUnique({
    where: { username },
    select: { passwordHash: true, isActive: true },
  });
  if (existing && !existing.isActive) {
    const passwordOk: boolean = await verify(existing.passwordHash, parsed.data.password).catch(() => false);
    if (passwordOk) return { ok: false, error: MSG_DISABLED }; // tidak dihitung sebagai percobaan gagal
    await recordLoginResult(username, ip, false);
    return { ok: false, error: MSG_INVALID };
  }

  try {
    await signIn("credentials", { username, password: parsed.data.password, redirect: false });
    return { ok: true };
  } catch (e) {
    if (e instanceof AuthError) return { ok: false, error: MSG_INVALID };
    throw e;
  }
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/login" });
}
