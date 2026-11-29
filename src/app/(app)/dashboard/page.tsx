import { requireUser } from "@/server/session";

export default async function DashboardPage() {
  const user = await requireUser();
  return (
    <div className="space-y-2">
      <h1 className="text-xl font-semibold">Dashboard</h1>
      <p className="text-muted-foreground">
        Masuk sebagai {user.name} ({user.role}). Ringkasan tool dibuat di Tahap 5.
      </p>
    </div>
  );
}
