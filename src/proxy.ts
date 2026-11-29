import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

const { auth } = NextAuth(authConfig);

// Next.js 16: jika muncul peringatan "middleware deprecated", ganti nama file
// menjadi src/proxy.ts dan ubah baris di bawah menjadi `export const proxy = auth;`
export const proxy = auth;

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico).*)"],
};
