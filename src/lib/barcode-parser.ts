// Alfabet tanpa karakter mudah tertukar (tanpa 0, O, 1, I, L)
export const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const CODE_LENGTH = 6;

export type CodeKind = "EMPLOYEE" | "TOOL";
export type ParsedCode =
  | { ok: true; kind: CodeKind; code: string }
  | { ok: false; reason: string };

const PREFIX: Record<CodeKind, string> = { EMPLOYEE: "EMP", TOOL: "TL" };
const PATTERN = new RegExp(`^(EMP|TL)-[${CODE_ALPHABET}]{${CODE_LENGTH}}$`);

export function parseCode(raw: string): ParsedCode {
  const code = raw.trim().toUpperCase();
  if (!code) return { ok: false, reason: "Kode kosong" };
  if (!PATTERN.test(code)) return { ok: false, reason: "Kode tidak dikenal" };
  return { ok: true, kind: code.startsWith("EMP-") ? "EMPLOYEE" : "TOOL", code };
}

export function prefixFor(kind: CodeKind) {
  return PREFIX[kind];
}
