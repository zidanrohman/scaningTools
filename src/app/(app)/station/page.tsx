import { requireUser } from "@/server/session";

export default async function StationPage() {
  const user = await requireUser();
  return (
    <div className="space-y-2">
      <h1 className="text-xl font-semibold">Stasiun scan</h1>
      <p className="text-muted-foreground">
        Petugas: {user.name}. Fitur scan dibuat di Tahap 4.
      </p>
    </div>
  );
}
