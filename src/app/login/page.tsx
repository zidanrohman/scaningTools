import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/session";
import { homeFor } from "@/lib/permissions";
import { LoginForm } from "@/components/auth/login-form";

type Props = { searchParams: Promise<{ status?: string }> };

export default async function LoginPage({ searchParams }: Props): Promise<React.JSX.Element> {
  // Jangan redirect di middleware: cookie akun nonaktif masih "valid" dan akan membuat loop.
  const user = await getCurrentUser();
  if (user) redirect(homeFor(user.role));

  const { status } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">ToolTracker</h1>
          <p className="text-sm text-muted-foreground">Masuk untuk mencatat peminjaman alat.</p>
        </div>
        {status === "disabled" && (
          <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            Akun Anda dinonaktifkan sehingga sesi berakhir. Hubungi admin untuk mengaktifkannya kembali.
          </p>
        )}
        <LoginForm />
      </div>
    </main>
  );
}
