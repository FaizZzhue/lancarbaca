"use client";

import { AlertTriangle, Loader2 } from "lucide-react";
import { useActionState, useState, useTransition } from "react";
import { simpanTeks } from "@/app/(app)/teks/actions";
import { Kolom } from "@/components/kolom";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { kirimTanpaReset, type StatusForm } from "@/lib/form";
import { JENJANG } from "@/lib/kelas";
import { analisisTeks, KATA_MAKS, KATA_MIN } from "@/lib/teks";
import { cn } from "@/lib/utils";

export interface TeksForm {
  id: string;
  judul: string;
  jenjang: number;
  isi: string;
}

/** Form tambah/ubah teks dengan hitungan kata langsung dan peringatan angka. */
export function FormTeks({ teks }: { teks?: TeksForm }) {
  const [status, aksi, menunggu] = useActionState<StatusForm, FormData>(simpanTeks, {});
  const [, mulai] = useTransition();
  const [judul, setJudul] = useState(teks?.judul ?? "");
  const [jenjang, setJenjang] = useState(teks ? String(teks.jenjang) : "");
  const [isi, setIsi] = useState(teks?.isi ?? "");
  const { jumlahKata, adaAngka } = analisisTeks(isi);
  const diLuarBatas = isi.trim() !== "" && (jumlahKata < KATA_MIN || jumlahKata > KATA_MAKS);

  return (
    <form onSubmit={kirimTanpaReset(aksi, mulai)} className="space-y-5" noValidate>
      {teks && <input type="hidden" name="id" value={teks.id} />}
      {status.galat && (
        <Alert variant="destructive" role="alert">
          <AlertDescription>{status.galat}</AlertDescription>
        </Alert>
      )}
      <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
        <Kolom
          label="Judul"
          name="judul"
          value={judul}
          onChange={(e) => setJudul(e.target.value)}
          galat={status.galatKolom?.judul}
          autoComplete="off"
        />
        <div className="space-y-1.5">
          <Label htmlFor="jenjang-teks">Jenjang</Label>
          <Select name="jenjang" value={jenjang} onValueChange={setJenjang}>
            <SelectTrigger
              id="jenjang-teks"
              className="h-11 w-full"
              aria-invalid={status.galatKolom?.jenjang ? true : undefined}
            >
              <SelectValue placeholder="Pilih kelas" />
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
      </div>

      <div className="space-y-1.5">
        <div className="flex items-end justify-between gap-2">
          <Label htmlFor="isi-teks">Isi teks</Label>
          <span
            className={cn(
              "text-sm tabular-nums",
              diLuarBatas ? "text-destructive font-medium" : "text-muted-foreground",
            )}
            aria-live="polite"
          >
            {jumlahKata} kata
          </span>
        </div>
        <Textarea
          id="isi-teks"
          name="isi"
          value={isi}
          onChange={(e) => setIsi(e.target.value)}
          rows={12}
          aria-invalid={status.galatKolom?.isi ? true : undefined}
          aria-describedby="isi-teks-ket"
          className="font-reading min-h-64 text-lg leading-relaxed"
          placeholder="Tulis atau tempel teks bacaan di sini. Pisahkan paragraf dengan baris kosong."
        />
        <p
          id="isi-teks-ket"
          className={cn(
            "text-sm",
            status.galatKolom?.isi ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {status.galatKolom?.isi ??
            `Panjang ${KATA_MIN}–${KATA_MAKS} kata. Untuk asesmen 1 menit, kelas 1–2 cukup 60–90 kata, kelas 3–4 sekitar 100–130, kelas 5–6 sekitar 150–180.`}
        </p>
        {adaAngka && (
          <Alert className="border-amber-300 bg-amber-50 text-amber-900">
            <AlertTriangle />
            <AlertDescription className="text-amber-900">
              Teks memuat angka. Tulis angka dengan huruf (mis. “tiga”, bukan “3”) agar penilaian
              lebih akurat.
            </AlertDescription>
          </Alert>
        )}
      </div>

      <Button type="submit" className="h-11 px-6" disabled={menunggu}>
        {menunggu && <Loader2 className="animate-spin" />}
        {teks ? "Simpan perubahan" : "Simpan teks"}
      </Button>
    </form>
  );
}
