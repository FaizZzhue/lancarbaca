"use client";

import { Loader2 } from "lucide-react";
import { useActionState, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { simpanBuku } from "@/app/(app)/pojok-baca/actions";
import { GalatForm } from "@/components/galat-form";
import { Kolom } from "@/components/kolom";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Textarea } from "@/components/ui/textarea";
import { SUMBER_BUKU } from "@/constants/buku";
import type { Buku, HasilBuku, SumberBuku } from "@/types/domain";
import { kirimTanpaReset } from "@/lib/form";
import type { StatusForm } from "@/types/domain";
import { JENJANG } from "@/constants/kelas";

type Awal = Partial<Buku> & Partial<HasilBuku>;

/** Dialog tambah (manual atau dari hasil pencarian) dan ubah buku. */
export function FormBuku({
  awal = {},
  judulDialog,
  children,
}: {
  awal?: Awal;
  judulDialog: string;
  children: React.ReactNode;
}) {
  const [buka, setBuka] = useState(false);
  return (
    <Dialog open={buka} onOpenChange={setBuka}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{judulDialog}</DialogTitle>
          <DialogDescription>
            Hanya data bukunya yang disimpan. Isi buku tetap dibaca di situs sumber.
          </DialogDescription>
        </DialogHeader>
        <Isian awal={awal} selesai={() => setBuka(false)} />
      </DialogContent>
    </Dialog>
  );
}

function Isian({ awal, selesai }: { awal: Awal; selesai: () => void }) {
  const [status, aksi, menunggu] = useActionState<StatusForm, FormData>(simpanBuku, {});
  const [, mulai] = useTransition();
  const [sumber, setSumber] = useState<SumberBuku>(awal.sumber ?? "lets_read");
  const galat = status.galatKolom ?? {};

  useEffect(() => {
    if (!status.ok) return;
    toast.success("Buku tersimpan.");
    selesai();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- hanya saat simpan berhasil
  }, [status.ok]);

  return (
    <form onSubmit={kirimTanpaReset(aksi, mulai)} className="space-y-4" noValidate>
      {awal.id && <input type="hidden" name="id" value={awal.id} />}
      <input type="hidden" name="id_sumber" value={awal.id_sumber ?? ""} />
      <GalatForm status={status} />
      <Kolom label="Judul" name="judul" defaultValue={awal.judul} galat={galat.judul} />
      <Kolom
        label="Penulis dan ilustrator (opsional)"
        name="penulis"
        defaultValue={awal.penulis ?? ""}
        galat={galat.penulis}
      />
      <div className="grid grid-cols-2 gap-4">
        <Pilih
          label="Dari kelas"
          name="jenjang_min"
          awal={awal.jenjang_min?.toString()}
          galat={galat.jenjang_min}
          opsi={JENJANG.map((j) => [String(j), `Kelas ${j}`])}
        />
        <Pilih
          label="Sampai kelas"
          name="jenjang_maks"
          awal={awal.jenjang_maks?.toString()}
          galat={galat.jenjang_maks}
          opsi={JENJANG.map((j) => [String(j), `Kelas ${j}`])}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Pilih
          label="Sumber"
          name="sumber"
          awal={sumber}
          ubah={(v) => setSumber(v as SumberBuku)}
          galat={galat.sumber}
          opsi={Object.entries(SUMBER_BUKU).map(([k, v]) => [k, v.label])}
        />
        <Kolom
          label="Bahasa"
          name="bahasa"
          defaultValue={awal.bahasa ?? "Indonesia"}
          galat={galat.bahasa}
        />
      </div>
      <Kolom
        label="Tautan baca"
        name="tautan_baca"
        type="url"
        defaultValue={awal.tautan_baca}
        galat={galat.tautan_baca}
        petunjuk={`Salin dari ${SUMBER_BUKU[sumber].host.join(" atau ")}.`}
      />
      <Kolom
        label="Tautan sampul (opsional)"
        name="sampul_url"
        type="url"
        defaultValue={awal.sampul_url ?? ""}
        galat={galat.sampul_url}
        petunjuk="Klik kanan sampul di situs sumber, lalu Salin alamat gambar. Kosongkan untuk sampul bawaan."
      />
      <Kolom
        label="Lisensi (opsional)"
        name="lisensi"
        defaultValue={awal.lisensi ?? ""}
        galat={galat.lisensi}
        petunjuk="Tulis sesuai halaman buku, misalnya CC BY 4.0."
      />
      <div className="space-y-1.5">
        <Label htmlFor="deskripsi-buku">Deskripsi singkat (opsional)</Label>
        <Textarea
          id="deskripsi-buku"
          name="deskripsi_singkat"
          rows={3}
          defaultValue={awal.deskripsi_singkat ?? ""}
          aria-invalid={galat.deskripsi_singkat ? true : undefined}
        />
        {galat.deskripsi_singkat && (
          <p className="text-destructive text-sm">{galat.deskripsi_singkat}</p>
        )}
      </div>
      <Button type="submit" className="h-11 w-full" disabled={menunggu}>
        {menunggu && <Loader2 className="animate-spin" />} Simpan buku
      </Button>
    </form>
  );
}

function Pilih({
  label,
  name,
  awal,
  ubah,
  galat,
  opsi,
}: {
  label: string;
  name: string;
  awal?: string;
  ubah?: (v: string) => void;
  galat?: string;
  opsi: string[][];
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={`buku-${name}`}>{label}</Label>
      <Select name={name} defaultValue={awal} onValueChange={ubah}>
        <SelectTrigger
          id={`buku-${name}`}
          className="h-11 w-full"
          aria-invalid={galat ? true : undefined}
        >
          <SelectValue placeholder="Pilih" />
        </SelectTrigger>
        <SelectContent>
          {opsi.map(([nilai, teks]) => (
            <SelectItem key={nilai} value={nilai}>
              {teks}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {galat && <p className="text-destructive text-sm">{galat}</p>}
    </div>
  );
}
