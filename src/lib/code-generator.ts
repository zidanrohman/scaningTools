import { randomInt } from "node:crypto";
import { CODE_ALPHABET, CODE_LENGTH, prefixFor, type CodeKind } from "./barcode-parser";

export function randomCode(kind: CodeKind): string {
  let s = "";
  for (let i = 0; i < CODE_LENGTH; i++) {
    s += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  }
  return `${prefixFor(kind)}-${s}`;
}

/** Ulangi sampai kode belum dipakai. `exists` mengecek ke DB. Kolom `code` tetap unique sebagai pengaman. */
export async function generateUniqueCode(
  kind: CodeKind,
  exists: (code: string) => Promise<boolean>,
  maxTries = 10,
): Promise<string> {
  for (let i = 0; i < maxTries; i++) {
    const code = randomCode(kind);
    if (!(await exists(code))) return code;
  }
  throw new Error("Gagal membuat kode unik, coba lagi");
}
