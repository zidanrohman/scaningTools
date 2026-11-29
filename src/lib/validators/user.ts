import { z } from "zod";

export const passwordSchema = z
  .string()
  .min(8, "Password minimal 8 karakter")
  .max(128, "Password maksimal 128 karakter");

export const createStaffSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(100, "Nama terlalu panjang"),
  username: z
    .string()
    .trim()
    .min(3, "Username minimal 3 karakter")
    .max(30, "Username maksimal 30 karakter")
    .regex(/^[A-Za-z0-9._-]+$/, "Hanya huruf, angka, titik, strip, dan underscore"),
  password: passwordSchema,
});
export type CreateStaffValues = z.infer<typeof createStaffSchema>;

export const resetPasswordSchema = z.object({
  userId: z.string().min(1),
  password: passwordSchema,
});

export const toggleActiveSchema = z.object({
  userId: z.string().min(1),
  isActive: z.boolean(),
});
