import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { homeFor, type Role } from "@/lib/permissions";

/**
 * Sumber kebenaran identitas: selalu cek DB, bukan hanya isi cookie.
 * Akun yang dinonaktifkan langsung kehilangan akses walau cookie-nya masih berlaku.
 */
export const getCurrentUser = cache(async () => {
  const session = await auth();
  const id = (session?.user as { id?: string } | undefined)?.id;
  if (!id) return null;
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, username: true, role: true, isActive: true },
  });
  if (!user || !user.isActive) return null;
  return user;
});

/** Untuk halaman (server component): redirect jika belum login. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    // Ada sesi tetapi akun sudah nonaktif/dihapus: beri penjelasan di halaman login
    const session = await auth();
    redirect(session?.user ? "/login?status=disabled" : "/login");
  }
  return user;
}

export async function requireRole(role: Role) {
  const user = await requireUser();
  if (user.role !== role) redirect(homeFor(user.role));
  return user;
}

/** Untuk Server Action / Route Handler: kembalikan null, bukan redirect. */
export async function getAuthorizedUser(role?: Role) {
  const user = await getCurrentUser();
  if (!user) return null;
  if (role && user.role !== role) return null;
  return user;
}
