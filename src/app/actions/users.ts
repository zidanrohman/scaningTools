"use server";

import { revalidatePath } from "next/cache";
import { getAuthorizedUser } from "@/server/session";
import { createStaff, resetStaffPassword, setStaffActive } from "@/server/user.service";
import { createStaffSchema, resetPasswordSchema, toggleActiveSchema } from "@/lib/validators/user";
import type { ActionResult } from "@/lib/types";

const DENIED: ActionResult = { ok: false, error: "Tidak diizinkan" };

export async function createStaffAction(input: unknown): Promise<ActionResult> {
  if (!(await getAuthorizedUser("ADMIN"))) return DENIED;
  const parsed = createStaffSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const result = await createStaff(parsed.data);
  if (result.ok) revalidatePath("/users");
  return result;
}

export async function setStaffActiveAction(input: unknown): Promise<ActionResult> {
  if (!(await getAuthorizedUser("ADMIN"))) return DENIED;
  const parsed = toggleActiveSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Data tidak valid" };
  const result = await setStaffActive(parsed.data.userId, parsed.data.isActive);
  if (result.ok) revalidatePath("/users");
  return result;
}

export async function resetStaffPasswordAction(input: unknown): Promise<ActionResult> {
  if (!(await getAuthorizedUser("ADMIN"))) return DENIED;
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  return resetStaffPassword(parsed.data.userId, parsed.data.password);
}
