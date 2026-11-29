"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { createStaffSchema, type CreateStaffValues } from "@/lib/validators/user";
import { createStaffAction } from "@/app/actions/users";

// Dialog dikontrol lewat state (tanpa DialogTrigger) agar cocok untuk shadcn versi Radix maupun Base UI.
export function CreateUserDialog(): React.JSX.Element {
  const [open, setOpen] = useState<boolean>(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateStaffValues>({
    resolver: zodResolver(createStaffSchema),
    defaultValues: { name: "", username: "", password: "" },
  });

  async function onSubmit(values: CreateStaffValues): Promise<void> {
    try {
      const result = await createStaffAction(values);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Akun petugas dibuat");
      reset();
      setOpen(false);
    } catch {
      toast.error("Server tidak merespons. Coba lagi.");
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>Tambah petugas</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah petugas</DialogTitle>
            <DialogDescription>Petugas bisa login dan menjalankan scan peminjaman.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="name">Nama</Label>
              <Input id="name" {...register("name")} />
              {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-username">Username</Label>
              <Input id="new-username" autoCapitalize="none" {...register("username")} />
              {errors.username && <p className="text-sm text-destructive">{errors.username.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">Password</Label>
              <Input id="new-password" type="password" autoComplete="new-password" {...register("password")} />
              {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
            </div>
            <DialogFooter>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Menyimpan..." : "Simpan petugas"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
