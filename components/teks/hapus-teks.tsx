"use client";

import { Loader2, Trash2 } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { hapusTeks } from "@/app/(app)/teks/actions";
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

export function HapusTeks({ id, judul, dipakai }: { id: string; judul: string; dipakai: number }) {
  const [menunggu, mulai] = useTransition();
  const hapus = () =>
    mulai(async () => {
      const r = await hapusTeks(id);
      if (r?.galat) toast.error(r.galat);
    });
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" className="h-10" disabled={menunggu}>
          {menunggu ? <Loader2 className="animate-spin" /> : <Trash2 />} Hapus
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus teks “{judul}”?</AlertDialogTitle>
          <AlertDialogDescription>
            {dipakai > 0
              ? `Teks ini sudah dipakai di ${dipakai} sesi. Hasil sesi tetap tersimpan, tetapi judulnya akan tampil sebagai "Teks sudah dihapus".`
              : "Teks ini belum pernah dipakai dalam asesmen."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={hapus}>
            Hapus teks
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
