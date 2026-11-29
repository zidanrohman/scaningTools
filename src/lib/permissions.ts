// Dipakai juga oleh middleware (edge): jangan import prisma/argon2 di sini.
export type Role = "ADMIN" | "STAFF";

// Halaman yang hanya boleh dibuka ADMIN. Tambahkan di sini saat tahap berikutnya.
const ADMIN_ONLY: RegExp[] = [
  /^\/users(\/|$)/,
  /^\/employees(\/|$)/,
  /^\/tools\/new(\/|$)/,
  /^\/tools\/print(\/|$)/,
  /^\/tools\/[^/]+\/edit(\/|$)/,
];

export const isAdminOnlyPath = (path: string) => ADMIN_ONLY.some((r) => r.test(path));

export const homeFor = (role: Role) => (role === "ADMIN" ? "/dashboard" : "/station");
