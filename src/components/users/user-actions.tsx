"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { passwordSchema } from "@/lib/validators/user";
import { resetStaffPasswordAction, setStaffActiveAction } from "@/app/actions/users";

const formSchema = z.object({ password: passwordSchema });
type FormValues = z.infer<typeof formSchema>;

type Props = { id: string; name: string; isActive: boolean };

// Dialog dikontrol lewat state (tanpa Trigger) agar cocok untuk shadcn versi Radix maupun Base UI.
export function UserActions({ id, name, isActive }: Props): React.JSX.Element {
  const [pending, startTransition] = useTransition();
  const [resetOpen, setResetOpen] = useState<boolean>(false);
  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: { password: "" } });

  function toggle(next: boolean): void {
    startTransition(async () => {
      try {
        const r = await setStaffActiveAction({ userId: id, isActive: next });
        if (r.ok) toast.success(next ? "Akun diaktifkan" : "Akun dinonaktifkan");
        else toast.error(r.error);
      } catch {
        toast.error("Server tidak merespons. Coba lagi.");
      }
    });
  }

  async function onReset(values: FormValues): Promise<void> {
    try {
      const r = await resetStaffPasswordAction({ userId: id, password: values.password });
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      toast.success("Password diperbarui");
      reset();
      setResetOpen(false);
    } catch {
      toast.error("Server tidak merespons. Coba lagi.");
    }
  }

  return (
    <div className="flex justify-end gap-2">
      <Button variant="outline" size="sm" onClick={() => setResetOpen(true)}>
        Reset password
      </Button>
      {isActive ? (
        <Button variant="outline" size="sm" disabled={pending} onClick={() => setConfirmOpen(true)}>
          Nonaktifkan
        </Button>
      ) : (
        <Button variant="outline" size="sm" disabled={pending} onClick={() => toggle(true)}>
          Aktifkan
        </Button>
      )}

      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset password {name}</DialogTitle>
            <DialogDescription>Password baru langsung berlaku. Sampaikan ke petugas yang bersangkutan.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onReset)} className="space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor={`pw-${id}`}>Password baru</Label>
              <Input id={`pw-${id}`} type="password" autoComplete="new-password" {...register("password")} />
              {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
            </div>
            <DialogFooter>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Menyimpan..." : "Simpan password"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Nonaktifkan {name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Petugas ini langsung tidak bisa login dan sesi yang sedang berjalan akan berakhir. Riwayat transaksinya tetap tersimpan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setConfirmOpen(false);
                toggle(false);
              }}
            >
              Nonaktifkan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
