import { requireRole } from "@/server/session";
import { listUsers } from "@/server/user.service";
import { formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CreateUserDialog } from "@/components/users/create-user-dialog";
import { UserActions } from "@/components/users/user-actions";

export default async function UsersPage() {
  await requireRole("ADMIN");
  const users = await listUsers();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Pengguna</h1>
          <p className="text-sm text-muted-foreground">Kelola akun petugas yang menjalankan scan.</p>
        </div>
        <CreateUserDialog />
      </div>

      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama</TableHead>
              <TableHead>Username</TableHead>
              <TableHead>Peran</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Dibuat</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="font-medium">{u.name}</TableCell>
                <TableCell>{u.username}</TableCell>
                <TableCell>
                  <Badge variant={u.role === "ADMIN" ? "default" : "secondary"}>
                    {u.role === "ADMIN" ? "Admin" : "Petugas"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={u.isActive ? "outline" : "destructive"}>{u.isActive ? "Aktif" : "Nonaktif"}</Badge>
                </TableCell>
                <TableCell>{formatDate(u.createdAt)}</TableCell>
                <TableCell className="text-right">
                  {u.role === "STAFF" ? (
                    <UserActions id={u.id} name={u.name} isActive={u.isActive} />
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
