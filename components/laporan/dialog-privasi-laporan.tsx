"use client";

import { ShieldAlert } from "lucide-react";
import { useState } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

interface DialogPrivasiLaporanProps {
  nama: string;
}

/** Popup peringatan privasi saat orang tua membuka tautan laporan rahasia siswa. */
export function DialogPrivasiLaporan({ nama }: DialogPrivasiLaporanProps) {
  const [buka, setBuka] = useState(true);

  return (
    <AlertDialog open={buka} onOpenChange={setBuka}>
      <AlertDialogContent className="rounded-3xl sm:max-w-md">
        <AlertDialogHeader className="items-center text-center sm:items-start sm:text-left">
          <div className="bg-warm-soft text-warm-ink mb-1 flex size-12 items-center justify-center rounded-2xl">
            <ShieldAlert className="size-6" aria-hidden="true" />
          </div>
          <AlertDialogTitle className="font-heading text-xl font-extrabold">
            Laporan Khusus Orang Tua
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm leading-relaxed">
            Laporan perkembangan membaca ini dibagikan secara pribadi oleh guru{" "}
            <strong className="text-ink">{nama}</strong>. Mohon tidak meneruskan tautannya kepada
            orang lain demi menjaga privasi anak.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction className="bg-brand hover:bg-brand/90 h-11 w-full rounded-full font-bold text-white sm:w-auto sm:px-6">
            Saya mengerti, buka laporan
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
