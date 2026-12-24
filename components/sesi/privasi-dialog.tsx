"use client";

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

const KUNCI = "lancarbaca:privasi-v2";

interface PrivasiDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSetuju: () => void;
}

export function privasiSudahDisetujui(): boolean {
  try {
    return localStorage.getItem(KUNCI) === "ya";
  } catch {
    return false;
  }
}

function setujuiPrivasi() {
  try {
    localStorage.setItem(KUNCI, "ya");
  } catch {
    // Mode privat peramban: dialog tetap ditampilkan pada sesi berikutnya.
  }
}

export function PrivasiDialog({ open, onOpenChange, onSetuju }: PrivasiDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Sebelum mulai</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-2 text-left">
              <p>
                LancarBaca memakai fitur pengenalan suara bawaan peramban. Suara siswa diproses oleh
                layanan pengenalan suara itu (milik Google di Chrome, Microsoft di Edge, Apple di
                Safari) untuk diubah menjadi teks.
              </p>
              <p>
                <strong>LancarBaca tidak menyimpan rekaman suara.</strong> Yang disimpan hanya teks
                hasil pengenalan dan penilaian per kata.
              </p>
              <p>
                Hasilnya hanya terlihat oleh Anda, kecuali Anda membagikan tautan laporan kepada
                orang tua siswa.
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              setujuiPrivasi();
              onSetuju();
            }}
          >
            Saya mengerti
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
