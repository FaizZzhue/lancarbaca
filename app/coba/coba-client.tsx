"use client";

import { motion, MotionConfig } from "framer-motion";
import { ArrowRight, BookOpen, RotateCcw, Sparkles, Trophy } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { IkonBintang } from "@/components/gamifikasi/bintang";
import { MaskotBuku } from "@/components/gamifikasi/maskot-buku";
import { PetasanPerayaan } from "@/components/gamifikasi/petasan-perayaan";
import { MaskotKelinci } from "@/components/landing/maskot-kancil";
import { BlurText } from "@/components/reactbits/blur-text";
import { ClickSpark } from "@/components/reactbits/click-spark";
import { Magnet } from "@/components/reactbits/magnet";
import { RollingCounter } from "@/components/reactbits/rolling-counter";
import { ShinyText } from "@/components/reactbits/shiny-text";
import { SpotlightCard } from "@/components/reactbits/spotlight-card";
import { TiltedCard } from "@/components/reactbits/tilted-card";
import { HasilRingkas } from "@/components/sesi/hasil-ringkas";
import { SesiMembaca, type HasilMembaca } from "@/components/sesi/sesi-membaca";
import { SusunKataCoba } from "@/components/sesi/susun-kata-coba";
import { SampulCerita } from "@/components/teks/sampul-cerita";
import { Button } from "@/components/ui/button";
import { SOAL_SUSUN_KATA_BY_TEKS_ID } from "@/constants/taman-cerita";
import { TEKS_BAWAAN } from "@/constants/teks-bawaan";
import { nilaiSesi } from "@/lib/scoring";
import type { TeksBawaan } from "@/types/domain";
import type { Koreksi, LabelKoreksi, Skor } from "@/types/scoring";

type TahapCoba = "pilih" | "baca" | "susun-kata" | "perayaan" | "hasil";

export function CobaClient() {
  const [teks, setTeks] = useState<TeksBawaan | null>(null);
  const [hasil, setHasil] = useState<HasilMembaca | null>(null);
  const [tahap, setTahap] = useState<TahapCoba>("pilih");
  const [koreksi, setKoreksi] = useState<Koreksi[]>([]);

  const dinilai = useMemo(
    () => (teks && hasil ? nilaiSesi(teks.isi, hasil.transkrip, hasil.durasiDetik, koreksi) : null),
    [teks, hasil, koreksi],
  );

  const pilihCerita = (pilihan: TeksBawaan) => {
    setTeks(pilihan);
    setHasil(null);
    setKoreksi([]);
    setTahap("baca");
  };

  const selesaiBaca = (data: HasilMembaca) => {
    setHasil(data);
    setTahap(teks && SOAL_SUSUN_KATA_BY_TEKS_ID[teks.id] ? "susun-kata" : "perayaan");
  };

  const ulang = () => {
    setHasil(null);
    setKoreksi([]);
    setTahap("baca");
  };

  if (!teks || tahap === "pilih") {
    return (
      <ClickSpark>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TEKS_BAWAAN.map((t) => (
            <TiltedCard key={t.id} maxTilt={5} scaleOnHover={1.01}>
              <SpotlightCard className="bg-card border-border flex h-full flex-col overflow-hidden rounded-3xl border shadow-xs">
                <div className="p-3 pb-0">
                  <SampulCerita id={t.id} judul={t.judul} jenjang={t.jenjang} ukuran="sedang" />
                </div>
                <div className="relative flex flex-1 flex-col gap-3 p-5">
                  <h3 className="font-heading text-ink text-xl font-bold">
                    {t.judul.replace("Latihan: ", "")}
                  </h3>
                  <p className="font-reading text-muted-foreground line-clamp-3 text-sm leading-relaxed">
                    {t.isi}
                  </p>
                  <Magnet strength={0.14} className="mt-auto w-full pt-2">
                    <Button className="bg-warm hover:bg-warm/90 h-11 w-full rounded-full font-bold text-white" onClick={() => pilihCerita(t)}>
                      Pilih cerita ini
                    </Button>
                  </Magnet>
                </div>
              </SpotlightCard>
            </TiltedCard>
          ))}
        </div>
      </ClickSpark>
    );
  }

  if (tahap === "baca" || !hasil || !dinilai) {
    return (
      <SesiMembaca
        key={teks.id}
        teksId={teks.id}
        jenjang={teks.jenjang}
        judul={teks.judul}
        isi={teks.isi}
        onSelesai={selesaiBaca}
        onBatal={() => {
          setTeks(null);
          setTahap("pilih");
        }}
      />
    );
  }

  const judulRingkas = teks.judul.replace("Latihan: ", "");
  const soalSusunKata = SOAL_SUSUN_KATA_BY_TEKS_ID[teks.id];

  if (tahap === "susun-kata" && soalSusunKata) {
    return (
      <ClickSpark>
        <SusunKataCoba
          teksId={teks.id}
          judul={judulRingkas}
          jenjang={teks.jenjang}
          soal={soalSusunKata}
          onLanjut={() => setTahap("perayaan")}
        />
      </ClickSpark>
    );
  }

  if (tahap === "perayaan") {
    return (
      <KartuPerayaanCoba
        judul={judulRingkas}
        skor={dinilai.skor}
        onLanjut={() => setTahap("hasil")}
      />
    );
  }

  const ubahLabel = (urutan: number, label: LabelKoreksi) =>
    setKoreksi((k) => [...k.filter((x) => x.urutan !== urutan), { urutan, label }]);

  const bintang = dinilai.skor.akurasi >= 95 ? 3 : dinilai.skor.akurasi >= 90 ? 2 : 1;
  const poin = bintang * 100 + dinilai.skor.kcpm;

  return (
    <ClickSpark>
      <div className="space-y-6">
        <SpotlightCard
          spotlightColor="rgba(255, 255, 255, 0.14)"
          className="bg-hero-banner rounded-3xl p-5 text-white shadow-md sm:p-7"
        >
          <div className="relative flex flex-col items-center gap-5 md:flex-row md:justify-between">
            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
              <div className="relative shrink-0">
                <SampulCerita
                  id={teks.id}
                  judul={judulRingkas}
                  jenjang={teks.jenjang}
                  ukuran="kecil"
                  className="w-32 shadow-md ring-2 ring-white/30"
                />
                <div className="pointer-events-none absolute -right-4 -bottom-3 w-14">
                  <MaskotKelinci className="w-14 drop-shadow-sm" />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-start">
                  {[1, 2, 3].map((n) => (
                    <IkonBintang key={n} isi={n <= bintang} className="size-6 drop-shadow-xs" />
                  ))}
                </div>
                <h2 className="font-heading text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl">
                  <BlurText text={`Hebat! "${judulRingkas}" selesai!`} />
                </h2>
                <p className="text-sm text-white/90">
                  {bintang === 3
                    ? "Suaramu sangat jelas dan lancar! Pertahankan semangat membacamu!"
                    : "Bagus sekali! Yuk klik kata yang ingin diperiksa atau coba baca sekali lagi."}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3 rounded-2xl bg-white/15 px-5 py-3.5 backdrop-blur-xs">
              <Trophy className="text-bintang size-8 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-white/80">Poin Latihan</p>
                <p className="font-heading text-2xl font-extrabold tabular-nums sm:text-3xl">
                  <RollingCounter value={poin} prefix="+" />
                </p>
              </div>
            </div>
          </div>
        </SpotlightCard>

        <HasilRingkas alignment={dinilai.alignment} skor={dinilai.skor} onLabelChange={ubahLabel} />

        <details className="text-muted-foreground text-sm">
          <summary className="cursor-pointer font-medium">Lihat transkrip mesin</summary>
          <p className="bg-secondary mt-2 rounded-2xl p-3.5">{hasil.transkrip || "(kosong)"}</p>
        </details>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <Magnet strength={0.14}>
            <Button className="bg-warm hover:bg-warm/90 h-11 w-full rounded-full px-6 font-bold text-white sm:w-auto" onClick={ulang}>
              <RotateCcw className="size-4" aria-hidden="true" /> Baca ulang
            </Button>
          </Magnet>
          <Button
            variant="outline"
            className="h-11 rounded-full px-6 font-semibold"
            onClick={() => {
              setHasil(null);
              setKoreksi([]);
              setTeks(null);
              setTahap("pilih");
            }}
          >
            <BookOpen className="size-4" aria-hidden="true" /> Pilih cerita lain
          </Button>
          <Button variant="link" className="h-11 sm:ml-auto" asChild>
            <Link href="/">Kembali ke beranda</Link>
          </Button>
        </div>
      </div>
    </ClickSpark>
  );
}

/** Kartu perayaan ringkas dengan petasan & bintang setelah selesai Susun Kata di Mode Coba. */
function KartuPerayaanCoba({ judul, skor, onLanjut }: { judul: string; skor: Skor; onLanjut: () => void }) {
  const bintang = skor.akurasi >= 95 ? 3 : skor.akurasi >= 90 ? 2 : 1;
  const poin = bintang * 100 + skor.kcpm;
  const keliling = 2 * Math.PI * 58;
  const offset = keliling * (1 - bintang / 3);

  return (
    <MotionConfig reducedMotion="user">
      <ClickSpark>
        <PetasanPerayaan />
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 240, damping: 20 }}
          className="bg-card border-border relative z-10 mx-auto max-w-md rounded-3xl border p-6 text-center shadow-lg shadow-black/5 sm:p-8"
        >
          <div className="mx-auto flex flex-col items-center gap-4">
            <div className="relative flex size-36 items-center justify-center">
              <svg viewBox="0 0 136 136" className="absolute inset-0 -rotate-90" aria-hidden="true">
                <circle cx="68" cy="68" r="58" fill="none" stroke="var(--secondary)" strokeWidth="9" />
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
              <Sparkles className="size-3.5" aria-hidden="true" />
              <RollingCounter value={poin} prefix="+" suffix={"\u00A0Poin"} /> · {skor.kcpm} KCPM
            </p>

            <div className="space-y-1">
              <h2 className="font-heading text-ink text-2xl font-extrabold">
                <BlurText text="Selesai membaca!" />
              </h2>
              <p className="text-muted-foreground text-sm">
                Cerita “{judul}” selesai dibaca dengan akurasi{" "}
                <strong className="text-ink tabular-nums">
                  {skor.akurasi.toLocaleString("id-ID")}%
                </strong>
                .
              </p>
            </div>

            <div role="img" aria-label={`Mendapat ${bintang} dari 3 bintang`} className="flex items-end gap-2.5">
              {[1, 2, 3].map((n) => (
                <motion.span
                  key={n}
                  initial={n <= bintang ? { scale: 0, rotate: -30, opacity: 0 } : undefined}
                  animate={n <= bintang ? { scale: 1, rotate: 0, opacity: 1 } : undefined}
                  transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.25 + n * 0.2 }}
                >
                  <IkonBintang isi={n <= bintang} className={n === 2 ? "size-12" : "size-10"} />
                </motion.span>
              ))}
            </div>

            <Magnet strength={0.16} className="mt-2 w-full">
              <Button className="bg-warm hover:bg-warm/90 h-12 w-full rounded-full text-base font-bold text-white" onClick={onLanjut}>
                <ShinyText text="Lihat hasil lengkap" /> <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </Magnet>
          </div>
        </motion.div>
      </ClickSpark>
    </MotionConfig>
  );
}
