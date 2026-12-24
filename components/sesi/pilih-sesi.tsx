"use client";

import { BookOpen, Check, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SampulCerita } from "@/components/teks/sampul-cerita";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { simpanDraft } from "@/lib/sesi-draft";
import type { KelasDenganSiswa, TeksRingkas } from "@/lib/types";
import { cn } from "@/lib/utils";
import { SesiMembaca, type HasilMembaca } from "./sesi-membaca";

interface PilihSesiProps {
  kelas: KelasDenganSiswa[];
  teks: TeksRingkas[];
  awal?: { kelasId?: string; siswaId?: string; teksId?: string };
}

const SEMUA = "semua";

/** Langkah pilih kelas → siswa → teks, lalu menjalankan sesi membaca. */
export function PilihSesi({ kelas, teks, awal }: PilihSesiProps) {
  const router = useRouter();
  const [kelasId, setKelasId] = useState(
    kelas.find((k) => k.id === awal?.kelasId)?.id ?? kelas[0]?.id ?? "",
  );
  const kelasAktif = kelas.find((k) => k.id === kelasId);
  const [siswaId, setSiswaId] = useState(
    kelasAktif?.siswa.find((s) => s.id === awal?.siswaId)?.id ?? "",
  );
  const teksAwal = teks.find((t) => t.id === awal?.teksId);
  const [teksId, setTeksId] = useState(teksAwal?.id ?? "");
  // Teks yang dipilih dari bank teks tetap terlihat walau jenjangnya beda dengan kelas.
  const [filterJenjang, setFilterJenjang] = useState<string>(
    teksAwal ? String(teksAwal.jenjang) : kelasAktif ? String(kelasAktif.jenjang) : SEMUA,
  );
  const [berjalan, setBerjalan] = useState(false);

  const siswa = kelasAktif?.siswa.find((s) => s.id === siswaId);
  const teksAktif = teks.find((t) => t.id === teksId);
  const daftarTeks = teks.filter(
    (t) => filterJenjang === SEMUA || String(t.jenjang) === filterJenjang,
  );

  if (berjalan && kelasAktif && siswa && teksAktif) {
    const selesai = ({ transkrip, durasiDetik }: HasilMembaca) => {
      simpanDraft({
        kelasId: kelasAktif.id,
        siswaId: siswa.id,
        namaSiswa: siswa.nama_panggilan,
        teksId: teksAktif.id,
        judulTeks: teksAktif.judul,
        isiTeks: teksAktif.isi,
        targetKcpm: kelasAktif.target_kcpm,
        transkrip,
        durasiDetik,
        dibuatPada: new Date().toISOString(),
      });
      router.push("/sesi/hasil");
    };
    return (
      <SesiMembaca
        teksId={teksAktif.id}
        jenjang={teksAktif.jenjang}
        judul={teksAktif.judul}
        isi={teksAktif.isi}
        namaSiswa={siswa.nama_panggilan}
        onSelesai={selesai}
        onBatal={() => setBerjalan(false)}
      />
    );
  }

  if (kelas.length === 0) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <CardContent className="space-y-4 py-6">
          <Users className="text-muted-foreground mx-auto size-10" />
          <p className="font-semibold">Belum ada kelas</p>
          <p className="text-muted-foreground text-sm">
            Buat kelas dan tambahkan siswa terlebih dahulu sebelum memulai asesmen.
          </p>
          <Button asChild className="h-11">
            <Link href="/kelas">Kelola kelas</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2">
            <Users className="size-5" /> 1. Pilih siswa
          </CardTitle>
          <Select
            value={kelasId}
            onValueChange={(id) => {
              setKelasId(id);
              setSiswaId("");
              const k = kelas.find((x) => x.id === id);
              if (k) setFilterJenjang(String(k.jenjang));
            }}
          >
            <SelectTrigger className="w-56" aria-label="Kelas">
              <SelectValue placeholder="Pilih kelas" />
            </SelectTrigger>
            <SelectContent>
              {kelas.map((k) => (
                <SelectItem key={k.id} value={k.id}>
                  {k.nama_kelas} · kelas {k.jenjang}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {kelasAktif && kelasAktif.siswa.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              Kelas ini belum punya siswa.{" "}
              <Link className="text-primary underline" href={`/kelas/${kelasAktif.id}`}>
                Tambah siswa
              </Link>
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {kelasAktif?.siswa.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSiswaId(s.id)}
                  aria-pressed={s.id === siswaId}
                  className={cn(
                    "flex min-h-12 items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                    "hover:bg-secondary focus-visible:ring-ring outline-none focus-visible:ring-2",
                    s.id === siswaId && "border-brand bg-accent font-semibold",
                  )}
                >
                  <span className="text-muted-foreground w-6 shrink-0 text-xs tabular-nums">
                    {s.nomor_absen ?? "–"}
                  </span>
                  <span className="truncate">{s.nama_panggilan}</span>
                  {s.id === siswaId && <Check className="text-brand ml-auto size-4" />}
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="size-5" /> 2. Pilih teks
          </CardTitle>
          <Select value={filterJenjang} onValueChange={setFilterJenjang}>
            <SelectTrigger className="w-40" aria-label="Jenjang teks">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={SEMUA}>Semua jenjang</SelectItem>
              {[1, 2, 3, 4, 5, 6].map((j) => (
                <SelectItem key={j} value={String(j)}>
                  Kelas {j}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {daftarTeks.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              Belum ada teks untuk jenjang ini.{" "}
              <Link className="text-primary underline" href="/teks">
                Buka bank teks
              </Link>
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {daftarTeks.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTeksId(t.id)}
                  aria-pressed={t.id === teksId}
                  className={cn(
                    "bg-card flex flex-col gap-2.5 rounded-2xl border p-3 text-left transition-colors",
                    "hover:border-brand/50 focus-visible:ring-ring cursor-pointer outline-none focus-visible:ring-2",
                    t.id === teksId && "border-brand bg-brand-soft/60",
                  )}
                >
                  <SampulCerita id={t.id} judul={t.judul} jenjang={t.jenjang} ukuran="kecil" />
                  <span className="flex items-center gap-2 font-semibold">
                    <span className="min-w-0 truncate">{t.judul}</span>
                    {t.id === teksId && <Check className="text-brand ml-auto size-4 shrink-0" />}
                  </span>
                  <span className="text-muted-foreground flex items-center gap-2 text-xs">
                    Kelas {t.jenjang} · {t.jumlah_kata} kata
                    {t.dibuat_oleh && <Badge variant="secondary">Teks saya</Badge>}
                  </span>
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="bg-background/95 sticky bottom-0 z-10 -mx-4 flex items-center gap-3 border-t px-4 py-3 backdrop-blur">
        <p className="text-muted-foreground min-w-0 flex-1 truncate text-sm">
          {siswa && teksAktif ? (
            <>
              <span className="text-foreground font-semibold">{siswa.nama_panggilan}</span> membaca{" "}
              <span className="text-foreground font-semibold">{teksAktif.judul}</span>
            </>
          ) : (
            "Pilih siswa dan teks untuk memulai."
          )}
        </p>
        <Button
          className="h-11 px-6"
          disabled={!siswa || !teksAktif}
          onClick={() => setBerjalan(true)}
        >
          Lanjut
        </Button>
      </div>
    </div>
  );
}
