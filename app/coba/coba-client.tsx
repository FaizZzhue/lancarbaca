"use client";

import { motion, MotionConfig } from "framer-motion";
import { ArrowRight, RotateCcw, Sparkles } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { IkonBintang } from "@/components/gamifikasi/bintang";
import { MaskotBuku } from "@/components/gamifikasi/maskot-buku";
import { HasilRingkas } from "@/components/sesi/hasil-ringkas";
import { SesiMembaca, type HasilMembaca } from "@/components/sesi/sesi-membaca";
import { SampulCerita } from "@/components/teks/sampul-cerita";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { countWords, nilaiSesi } from "@/lib/scoring";
import type { Koreksi, LabelKoreksi, Skor } from "@/types/scoring";
import { TEKS_LATIHAN } from "@/constants/teks-bawaan";
import type { TeksLatihan } from "@/types/domain";

export function CobaClient() {
  const [teks, setTeks] = useState<TeksLatihan | null>(null);
  const [hasil, setHasil] = useState<HasilMembaca | null>(null);
  const [tampilPerayaan, setTampilPerayaan] = useState(false);
  const [koreksi, setKoreksi] = useState<Koreksi[]>([]);

  const dinilai = useMemo(
    () => (teks && hasil ? nilaiSesi(teks.isi, hasil.transkrip, hasil.durasiDetik, koreksi) : null),
    [teks, hasil, koreksi],
  );

  const selesaiBaca = (data: HasilMembaca) => {
    setHasil(data);
    setTampilPerayaan(true);
  };

  const ulang = () => {
    setHasil(null);
    setTampilPerayaan(false);
    setKoreksi([]);
  };

  if (!teks) {
    return (
      <div className="grid gap-5 sm:grid-cols-2">
        {TEKS_LATIHAN.map((t) => (
          <Card key={t.id} className="overflow-hidden rounded-3xl pt-0">
            <div className="p-3 pb-0">
              <SampulCerita id={t.id} judul={t.judul} jenjang={t.jenjang} ukuran="sedang" />
            </div>
            <CardHeader>
              <CardTitle className="font-heading text-xl">
                {t.judul.replace("Latihan: ", "")}
              </CardTitle>
              <CardDescription>
                Kelas {t.jenjang} · {countWords(t.isi)} kata
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="font-reading text-muted-foreground line-clamp-3">{t.isi}</p>
              <Button className="mt-4 h-11 w-full rounded-full" onClick={() => setTeks(t)}>
                Pilih cerita ini
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!hasil || !dinilai) {
    return (
      <SesiMembaca
        key={teks.id}
        teksId={teks.id}
        jenjang={teks.jenjang}
        judul={teks.judul}
        isi={teks.isi}
        onSelesai={selesaiBaca}
        onBatal={() => setTeks(null)}
      />
    );
  }

  if (tampilPerayaan) {
    return (
      <KartuPerayaanCoba
        judul={teks.judul.replace("Latihan: ", "")}
        skor={dinilai.skor}
        onLanjut={() => setTampilPerayaan(false)}
      />
    );
  }

  const ubahLabel = (urutan: number, label: LabelKoreksi) =>
    setKoreksi((k) => [...k.filter((x) => x.urutan !== urutan), { urutan, label }]);

  return (
    <div className="space-y-6">
      <HasilRingkas alignment={dinilai.alignment} skor={dinilai.skor} onLabelChange={ubahLabel} />
      <details className="text-muted-foreground text-sm">
        <summary className="cursor-pointer">Lihat transkrip mesin</summary>
        <p className="bg-secondary mt-2 rounded-xl p-3">{hasil.transkrip || "(kosong)"}</p>
      </details>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button className="h-11 rounded-full px-6" onClick={ulang}>
          <RotateCcw className="size-4" aria-hidden="true" /> Baca ulang
        </Button>
        <Button
          variant="outline"
          className="h-11 rounded-full px-6"
          onClick={() => {
            ulang();
            setTeks(null);
          }}
        >
          Pilih cerita lain
        </Button>
        <Button variant="link" className="h-11 sm:ml-auto" asChild>
          <Link href="/">Kembali ke beranda</Link>
        </Button>
      </div>
    </div>
  );
}

/** Kartu perayaan ringkas setelah selesai membaca di mode coba (Gambar 3). */
function KartuPerayaanCoba({
  judul,
  skor,
  onLanjut,
}: {
  judul: string;
  skor: Skor;
  onLanjut: () => void;
}) {
  const bintang = skor.akurasi >= 95 ? 3 : skor.akurasi >= 90 ? 2 : 1;
  const keliling = 2 * Math.PI * 58;
  const offset = keliling * (1 - bintang / 3);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ scale: 0.94, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="bg-card border-border mx-auto max-w-md rounded-3xl border p-6 text-center shadow-lg shadow-black/5 sm:p-8"
      >
        <div className="mx-auto flex flex-col items-center gap-4">
          <div className="relative flex size-36 items-center justify-center">
            <svg viewBox="0 0 136 136" className="absolute inset-0 -rotate-90" aria-hidden="true">
              <circle
                cx="68"
                cy="68"
                r="58"
                fill="none"
                stroke="var(--secondary)"
                strokeWidth="9"
              />
              <motion.circle
                cx="68"
                cy="68"
                r="58"
                fill="none"
                stroke="var(--brand)"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={keliling}
                initial={{ strokeDashoffset: keliling }}
                animate={{ strokeDashoffset: offset }}
                transition={{ duration: 0.85, ease: "easeOut" }}
              />
            </svg>
            <MaskotBuku className="size-24 border-white" />
          </div>

          <p className="bg-warm-soft text-warm-ink inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold">
            <Sparkles className="size-3.5" aria-hidden="true" />+{bintang} Bintang · {skor.kcpm} KCPM
          </p>

          <div className="space-y-1">
            <h2 className="font-heading text-ink text-2xl font-extrabold">
              Selesai membaca!
            </h2>
            <p className="text-muted-foreground text-sm">
              Cerita “{judul}” selesai dibaca dengan akurasi{" "}
              <strong className="text-ink tabular-nums">
                {skor.akurasi.toLocaleString("id-ID")}%
              </strong>
              .
            </p>
          </div>

          <div
            role="img"
            aria-label={`Mendapat ${bintang} dari 3 bintang`}
            className="flex items-center gap-2"
          >
            {[1, 2, 3].map((n) => (
              <IkonBintang key={n} isi={n <= bintang} className="size-10" />
            ))}
          </div>

          <Button className="mt-2 h-12 w-full rounded-full text-base font-bold" onClick={onLanjut}>
            Lihat hasil lengkap <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </motion.div>
    </MotionConfig>
  );
}
