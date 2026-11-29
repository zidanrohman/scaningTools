import { Button } from "@/components/ui/button";
import { logoutAction } from "@/app/actions/auth";
import { NavLinks, type NavItem } from "./nav-links";

// Tambahkan item di sini saat halaman tahap berikutnya selesai.
const NAV: (NavItem & { adminOnly?: boolean })[] = [
  { href: "/station", label: "Stasiun scan" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/users", label: "Pengguna", adminOnly: true },
];

export function AppHeader({ name, role }: { name: string; role: "ADMIN" | "STAFF" }) {
  const items = NAV.filter((i) => !i.adminOnly || role === "ADMIN");
  return (
    <header className="border-b">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 p-3 md:px-6">
        <span className="font-semibold">ToolTracker</span>
        <NavLinks items={items} />
        <div className="ml-auto flex items-center gap-3">
          <span className="text-sm text-muted-foreground">
            {name} · {role === "ADMIN" ? "Admin" : "Petugas"}
          </span>
          <form action={logoutAction}>
            <Button type="submit" variant="outline" size="sm">
              Keluar
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
