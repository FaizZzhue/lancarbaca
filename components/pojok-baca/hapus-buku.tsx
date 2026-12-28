"use client";

import { Loader2, Trash2 } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { hapusBuku } from "@/app/(app)/pojok-baca/actions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

export function HapusBuku({ id, judul }: { id: string; judul: string }) {
  const [menunggu, mulai] = useTransition();
  const hapus = () =>
    mulai(async () => {
      const r = await hapusBuku(id);
      if (r.galat) toast.error(r.galat);
      else toast.success("Buku dihapus.");
    });
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="outline"
          className="h-10"
          disabled={menunggu}
          aria-label={`Hapus ${judul}`}
        >
          {menunggu ? <Loader2 className="animate-spin" /> : <Trash2 />}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus “{judul}” dari koleksi?</AlertDialogTitle>
          <AlertDialogDescription>
            Buku ini tidak tampil lagi untuk semua guru. Bukunya sendiri tetap ada di situs sumber.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={hapus}>
            Hapus buku
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
