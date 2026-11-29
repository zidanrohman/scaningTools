import { Prisma } from "@prisma/client";
import { hash } from "@node-rs/argon2";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/types";

export function listUsers() {
  return prisma.user.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
    select: { id: true, name: true, username: true, role: true, isActive: true, createdAt: true },
  });
}

// Akun yang dibuat lewat aplikasi selalu STAFF. Admin hanya dari seed.
export async function createStaff(input: { name: string; username: string; password: string }): Promise<ActionResult> {
  try {
    await prisma.user.create({
      data: {
        name: input.name.trim(),
        username: input.username.trim().toLowerCase(),
        passwordHash: await hash(input.password),
        role: "STAFF",
      },
    });
    return { ok: true };
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { ok: false, error: "Username sudah dipakai" };
    }
    throw e;
  }
}

// updateMany + role STAFF: admin tidak bisa menonaktifkan akun admin (termasuk dirinya sendiri)
export async function setStaffActive(userId: string, isActive: boolean): Promise<ActionResult> {
  const res = await prisma.user.updateMany({ where: { id: userId, role: "STAFF" }, data: { isActive } });
  return res.count === 0 ? { ok: false, error: "Akun petugas tidak ditemukan" } : { ok: true };
}

export async function resetStaffPassword(userId: string, password: string): Promise<ActionResult> {
  const res = await prisma.user.updateMany({
    where: { id: userId, role: "STAFF" },
    data: { passwordHash: await hash(password) },
  });
  return res.count === 0 ? { ok: false, error: "Akun petugas tidak ditemukan" } : { ok: true };
}
