"use client";

import { Loader2 } from "lucide-react";
import { useActionState, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { buatKelas, ubahKelas } from "@/app/(app)/kelas/actions";
import { Kolom } from "@/components/kolom";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { kirimTanpaReset, type StatusForm } from "@/lib/form";
import { JENJANG, TARGET_ACUAN } from "@/lib/kelas";

export interface KelasForm {
  id: string;
  nama_kelas: string;
  jenjang: number;
  target_kcpm: number | null;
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
      : `Belum ada acuan untuk kelas ${jenjang}. Isi sesuai kebijakan sekolah, atau kosongkan.`;

  return (
    <form onSubmit={kirimTanpaReset(aksi, mulai)} className="space-y-4" noValidate>
      {kelas && <input type="hidden" name="id" value={kelas.id} />}
      {status.galat && (
        <Alert variant="destructive" role="alert">
          <AlertDescription>{status.galat}</AlertDescription>
        </Alert>
      )}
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
      <DialogFooter>
        <Button type="submit" className="h-11 w-full sm:w-auto" disabled={menunggu}>
          {menunggu && <Loader2 className="animate-spin" />}
          {kelas ? "Simpan perubahan" : "Buat kelas"}
        </Button>
      </DialogFooter>
    </form>
  );
}
