"use client";

import { Loader2 } from "lucide-react";
import { useActionState, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { buatKelas, ubahKelas } from "@/app/(app)/kelas/actions";
import { Kolom } from "@/components/kolom";
import { GalatForm } from "@/components/galat-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { kirimTanpaReset } from "@/lib/form";
import type { StatusForm } from "@/types/domain";
import { JENJANG, TARGET_ACUAN } from "@/constants/kelas";

export interface KelasForm {
  id: string;
  nama_kelas: string;
  jenjang: number;
  target_kcpm: number | null;
  target_bintang: number | null;
  layar_perayaan: boolean;
}

/** Dialog tambah/ubah kelas. Target KCPM terisi otomatis dari acuan jenjang 2–4. */
export function DialogKelas({ kelas, pemicu }: { kelas?: KelasForm; pemicu: React.ReactNode }) {
  const [buka, setBuka] = useState(false);
  return (
    <Dialog open={buka} onOpenChange={setBuka}>
      <DialogTrigger asChild>{pemicu}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{kelas ? "Ubah kelas" : "Tambah kelas"}</DialogTitle>
          <DialogDescription>
            {kelas
              ? "Perubahan target tidak mengubah hasil asesmen yang sudah tersimpan."
              : "Setelah kelas dibuat, Anda bisa langsung menambahkan siswa."}
          </DialogDescription>
        </DialogHeader>
        {buka && <IsiForm kelas={kelas} tutup={() => setBuka(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function IsiForm({ kelas, tutup }: { kelas?: KelasForm; tutup: () => void }) {
  const [status, aksi, menunggu] = useActionState<StatusForm, FormData>(
    kelas ? ubahKelas : buatKelas,
    {},
  );
  const [, mulai] = useTransition();
  const [jenjang, setJenjang] = useState(
    status.nilai?.jenjang ?? (kelas ? String(kelas.jenjang) : ""),
  );
  const [target, setTarget] = useState(
    status.nilai?.target_kcpm ?? (kelas?.target_kcpm ? String(kelas.target_kcpm) : ""),
  );
  const [targetDiubah, setTargetDiubah] = useState(Boolean(kelas));

  useEffect(() => {
    if (status.ok) {
      toast.success("Kelas diperbarui.");
      tutup();
    }
  }, [status.ok, tutup]);

  const pilihJenjang = (v: string) => {
    setJenjang(v);
    if (!targetDiubah) setTarget(TARGET_ACUAN[Number(v)] ? String(TARGET_ACUAN[Number(v)]) : "");
  };

  const acuan = TARGET_ACUAN[Number(jenjang)];
  const petunjukTarget = !jenjang
    ? "Pilih jenjang dulu untuk melihat acuan."
    : acuan
      ? `Acuan awal kelas ${jenjang}: ${acuan} KCPM (Kusumaningtyas dkk., 2025). Boleh diubah.`
      : `Belum ada acuan untuk kelas ${jenjang}. Kosongkan dulu, lalu tetapkan setelah melihat hasil beberapa sesi pertama siswa.`;

  return (
    <form onSubmit={kirimTanpaReset(aksi, mulai)} className="space-y-4" noValidate>
      {kelas && <input type="hidden" name="id" value={kelas.id} />}
      <GalatForm status={status} />
      <Kolom
        label="Nama kelas"
        name="nama_kelas"
        placeholder="mis. 3A"
        defaultValue={status.nilai?.nama_kelas ?? kelas?.nama_kelas}
        galat={status.galatKolom?.nama_kelas}
        autoComplete="off"
        required
      />
      <div className="space-y-1.5">
        <Label htmlFor="jenjang">Jenjang</Label>
        <Select name="jenjang" value={jenjang} onValueChange={pilihJenjang}>
          <SelectTrigger
            id="jenjang"
            className="h-11 w-full"
            aria-invalid={status.galatKolom?.jenjang ? true : undefined}
          >
            <SelectValue placeholder="Pilih kelas 1–6" />
          </SelectTrigger>
          <SelectContent>
            {JENJANG.map((j) => (
              <SelectItem key={j} value={String(j)}>
                Kelas {j}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {status.galatKolom?.jenjang && (
          <p className="text-destructive text-sm">{status.galatKolom.jenjang}</p>
        )}
      </div>
      <Kolom
        label="Target KCPM"
        name="target_kcpm"
        type="number"
        inputMode="numeric"
        min={1}
        max={300}
        value={target}
        onChange={(e) => {
          setTarget(e.target.value);
          setTargetDiubah(true);
        }}
        galat={status.galatKolom?.target_kcpm}
        petunjuk={petunjukTarget}
      />
      {kelas && (
        <>
          <Kolom
            label="Target bintang kelas per bulan"
            name="target_bintang"
            type="number"
            inputMode="numeric"
            min={1}
            max={2000}
            defaultValue={kelas.target_bintang ?? ""}
            galat={status.galatKolom?.target_bintang}
            petunjuk="Target bersama satu kelas. Kosongkan untuk memakai 3 bintang × jumlah siswa."
          />
          <label className="flex min-h-11 items-start gap-3 py-1">
            <input
              type="checkbox"
              name="layar_perayaan"
              value="ya"
              defaultChecked={kelas.layar_perayaan}
              className="accent-brand mt-0.5 size-5 shrink-0"
            />
            <span className="text-sm">
              <span className="block font-medium">Tampilkan layar perayaan</span>
              <span className="text-muted-foreground">
                Siswa melihat bintang dan lencananya setelah hasil disimpan.
              </span>
            </span>
          </label>
        </>
      )}
      <DialogFooter>
        <Button type="submit" className="h-11 w-full sm:w-auto" disabled={menunggu}>
          {menunggu && <Loader2 className="animate-spin" />}
          {kelas ? "Simpan perubahan" : "Buat kelas"}
        </Button>
      </DialogFooter>
    </form>
  );
}
