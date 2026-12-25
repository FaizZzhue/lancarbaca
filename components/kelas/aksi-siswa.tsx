"use client";

import { Loader2, Pencil, Trash2 } from "lucide-react";
import { useActionState, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { hapusSiswa, ubahSiswa } from "@/app/(app)/kelas/actions";
import { GalatForm } from "@/components/galat-form";
import { Kolom } from "@/components/kolom";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { kirimTanpaReset } from "@/lib/form";
import type { StatusForm } from "@/types/domain";
import type { SiswaRingkas } from "@/types/domain";

interface AksiSiswaProps {
  siswa: SiswaRingkas;
  kelasId: string;
}

export function AksiSiswa({ siswa, kelasId }: AksiSiswaProps) {
  return (
    <div className="flex justify-end gap-1">
      <DialogUbahSiswa siswa={siswa} kelasId={kelasId} />
      <HapusSiswa siswa={siswa} kelasId={kelasId} />
    </div>
  );
}

function DialogUbahSiswa({ siswa, kelasId }: AksiSiswaProps) {
  const [buka, setBuka] = useState(false);

  return (
    <Dialog open={buka} onOpenChange={setBuka}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`Ubah ${siswa.nama_panggilan}`}>
          <Pencil />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Ubah siswa</DialogTitle>
          <DialogDescription>Hasil asesmen siswa ini tetap tersimpan.</DialogDescription>
        </DialogHeader>
        {buka && <IsiUbahSiswa siswa={siswa} kelasId={kelasId} tutup={() => setBuka(false)} />}
      </DialogContent>
    </Dialog>
  );
}

interface IsiUbahSiswaProps extends AksiSiswaProps {
  tutup: () => void;
}

function IsiUbahSiswa({ siswa, kelasId, tutup }: IsiUbahSiswaProps) {
  const [status, aksi, menunggu] = useActionState<StatusForm, FormData>(ubahSiswa, {});
  const [, mulai] = useTransition();
  // Dikendalikan state: React tidak menyegarkan defaultValue kolom angka yang sedang fokus.
  const [nama, setNama] = useState(siswa.nama_panggilan);
  const [nomor, setNomor] = useState(siswa.nomor_absen ? String(siswa.nomor_absen) : "");

  useEffect(() => {
    if (status.ok) {
      toast.success("Data siswa diperbarui.");
      tutup();
    }
  }, [status.ok, tutup]);

  return (
    <form onSubmit={kirimTanpaReset(aksi, mulai)} className="space-y-4" noValidate>
      <input type="hidden" name="id" value={siswa.id} />
      <input type="hidden" name="kelas_id" value={kelasId} />
      <GalatForm status={status} />
      <Kolom
        label="Nama panggilan"
        name="nama_panggilan"
        value={nama}
        onChange={(e) => setNama(e.target.value)}
        galat={status.galatKolom?.nama_panggilan}
        autoComplete="off"
      />
      <Kolom
        label="Nomor absen"
        name="nomor_absen"
        type="number"
        inputMode="numeric"
        min={1}
        max={99}
        value={nomor}
        onChange={(e) => setNomor(e.target.value)}
        galat={status.galatKolom?.nomor_absen}
        petunjuk="Opsional, 1–99"
      />
      <DialogFooter>
        <Button type="submit" className="h-11 w-full sm:w-auto" disabled={menunggu}>
          {menunggu && <Loader2 className="animate-spin" />} Simpan
        </Button>
      </DialogFooter>
    </form>
  );
}

function HapusSiswa({ siswa, kelasId }: AksiSiswaProps) {
  const [menunggu, mulai] = useTransition();
  const hapus = () =>
    mulai(async () => {
      const r = await hapusSiswa(siswa.id, kelasId);
      if (r.galat) toast.error(r.galat);
      else toast.success(`${siswa.nama_panggilan} dihapus.`);
    });

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`Hapus ${siswa.nama_panggilan}`} disabled={menunggu}>
          {menunggu ? <Loader2 className="animate-spin" /> : <Trash2 />}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus {siswa.nama_panggilan}?</AlertDialogTitle>
          <AlertDialogDescription>
            Semua hasil asesmen {siswa.nama_panggilan} ikut terhapus dan tidak bisa dikembalikan.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={hapus}>
            Hapus siswa
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
