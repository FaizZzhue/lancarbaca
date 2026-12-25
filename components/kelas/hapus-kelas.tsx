"use client";

import { Loader2, Trash2 } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { hapusKelas } from "@/app/(app)/kelas/actions";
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

export function HapusKelas({
  id,
  nama,
  jumlahSiswa,
}: {
  id: string;
  nama: string;
  jumlahSiswa: number;
}) {
  const [menunggu, mulai] = useTransition();
  const hapus = () =>
    mulai(async () => {
      const r = await hapusKelas(id);
      if (r?.galat) toast.error(r.galat);
    });

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" className="h-10 rounded-full px-4 font-semibold" disabled={menunggu}>
          {menunggu ? <Loader2 className="animate-spin" /> : <Trash2 />} Hapus
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus kelas {nama}?</AlertDialogTitle>
          <AlertDialogDescription>
            {jumlahSiswa > 0
              ? `${jumlahSiswa} siswa beserta semua hasil asesmennya ikut terhapus dan tidak bisa dikembalikan.`
              : "Kelas ini belum punya siswa."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={hapus}>
            Hapus kelas
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
