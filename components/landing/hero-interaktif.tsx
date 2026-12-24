"use client";

import { motion, MotionConfig } from "framer-motion";
import { BookOpen, Mic, Play, RotateCcw, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MaskotKelinci } from "@/components/landing/maskot-kancil";
import { SampulCerita } from "@/components/teks/sampul-cerita";
import { Button } from "@/components/ui/button";
import { KATA_DEMO_BERANDA } from "@/lib/demo-beranda";
import { GAYA_LABEL, NAMA_LABEL } from "@/lib/gaya-kata";
import type { Label } from "@/lib/scoring";
import { cn } from "@/lib/utils";

const URUTAN_SIKLUS: readonly Label[] = ["benar", "salah", "terlewat"];

function hitungStatistikDemo(daftarLabel: readonly Label[], batas: number) {
  const terbaca = daftarLabel.slice(0, batas);
  const benar = terbaca.filter((l) => l === "benar").length;
  const dinilai = terbaca.filter((l) => l !== "belum_dibaca").length;
  const akurasi = dinilai > 0 ? Math.round((benar / dinilai) * 100) : 0;
  const kcpm = Math.round(benar * 5.2);
  const bintang = akurasi >= 95 ? 3 : akurasi >= 80 ? 2 : 1;
  return { akurasi, kcpm, bintang };
}

/**
 * Hero beranda mengacu komposisi gambar referensi:
 * lanskap sekolah & taman baca di bawah, langit mint lembut di atas, tipografi kiri beraksen
 * oranye & hijau, maskot kelinci pembaca melambai di trotoar, dan kartu demo interaktif di kanan.
 */
export function HeroInteraktif({ masuk }: { masuk: boolean }) {
  const [labelKata, setLabelKata] = useState<Label[]>(() =>
    KATA_DEMO_BERANDA.map((k) => k.labelAwal),
  );
  const [indeksTampil, setIndeksTampil] = useState<number>(KATA_DEMO_BERANDA.length);
  const [sedangSimulasi, setSedangSimulasi] = useState(false);

  useEffect(() => {
    if (!sedangSimulasi) return;
    if (indeksTampil >= KATA_DEMO_BERANDA.length) {
      setSedangSimulasi(false);
      return;
    }
    const timer = window.setTimeout(() => setIndeksTampil((n) => n + 1), 240);
    return () => window.clearTimeout(timer);
  }, [sedangSimulasi, indeksTampil]);

  const mulaiSimulasi = () => {
    setLabelKata(KATA_DEMO_BERANDA.map((k) => k.labelAwal));
    setIndeksTampil(0);
    setSedangSimulasi(true);
  };

  const ubahKata = (indeks: number) => {
    if (sedangSimulasi) return;
    setLabelKata((prev) =>
      prev.map((l, i) => {
        if (i !== indeks) return l;
        const pos = URUTAN_SIKLUS.indexOf(l);
        return URUTAN_SIKLUS[(pos + 1) % URUTAN_SIKLUS.length];
      }),
    );
  };

  const stat = hitungStatistikDemo(labelKata, indeksTampil);

  return (
    <MotionConfig reducedMotion="user">
      <section className="bg-brand-soft relative min-h-[680px] overflow-hidden pt-24 pb-28 sm:pt-28 sm:pb-36 lg:min-h-[740px]">
        {/* Lanskap ilustrasi penuh sekolah & taman baca di bagian bawah */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <Image
            src="/ilustrasi/hero-lanskap.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-bottom"
          />
          <div className="from-brand-soft/65 via-brand-soft/20 absolute inset-0 bg-gradient-to-b to-transparent" />
        </div>

        {/* Kupu-kupu lembut melayang (animasi anak-anak) */}
        <KupuKupuMelayang />

        <div className="relative z-10 mx-auto grid w-full max-w-6xl items-start gap-10 px-4 pt-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12">
          {/* Kolom kiri: komposisi tipografi & dua tombol kapsul seperti gambar referensi */}
          <div className="space-y-6">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="bg-card text-ink inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold tracking-wider uppercase shadow-xs"
            >
              Mulai petualangan membaca
              <BookOpen className="text-brand size-3.5" aria-hidden="true" />
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 }}
              className="font-heading text-ink text-4xl leading-[1.08] font-extrabold tracking-tight sm:text-5xl lg:text-[3.4rem]"
            >
              Waktunya <span className="text-warm">membaca,</span>
              <br />
              tumbuhkan minat
              <br />
              dan raih
              <br />
              <span className="text-brand">petualangan seru!</span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.12 }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <Button
                asChild
                size="lg"
                className="h-12 rounded-full px-7 text-base font-bold shadow-sm"
              >
                <Link href={masuk ? "/sesi/baru" : "/daftar"}>
                  {masuk ? "Mulai Asesmen" : "Daftar Gratis"}
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-brand/50 text-brand-ink bg-card/85 hover:bg-card h-12 rounded-full px-7 text-base font-bold backdrop-blur-xs"
              >
                <Link href="/coba">
                  <Mic className="text-warm size-4" aria-hidden="true" /> Coba Membaca
                </Link>
              </Button>
            </motion.div>

            <p className="text-ink/80 max-w-md text-sm font-medium">
              Asesmen membaca nyaring 60 detik untuk siswa SD, dasbor rapi untuk guru, dan laporan
              singkat tanpa login untuk orang tua.
            </p>
          </div>

          {/* Kolom kanan: kartu baca interaktif mengambang di atas taman baca */}
          <KartuPetualanganInteraktif
            labelKata={labelKata}
            indeksTampil={indeksTampil}
            sedangSimulasi={sedangSimulasi}
            stat={stat}
            onMulai={mulaiSimulasi}
            onUbahKata={ubahKata}
          />
        </div>

        {/* Maskot Kelinci Pembaca & kotak buku mini berdiri di trotoar bawah seperti gambar referensi */}
        <div className="pointer-events-none relative z-10 mx-auto mt-6 flex w-full max-w-6xl items-end px-4 sm:px-6 lg:absolute lg:inset-x-0 lg:bottom-2 lg:mt-0">
          <div className="flex items-end gap-2 pl-2 sm:pl-20 lg:pl-[21%]">
            <MaskotKelinci className="w-28 sm:w-36 lg:w-40" />
            <RakBukuMini className="mb-2 w-24 sm:w-28" />
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

function KartuPetualanganInteraktif({
  labelKata,
  indeksTampil,
  sedangSimulasi,
  stat,
  onMulai,
  onUbahKata,
}: {
  labelKata: readonly Label[];
  indeksTampil: number;
  sedangSimulasi: boolean;
  stat: { akurasi: number; kcpm: number; bintang: number };
  onMulai: () => void;
  onUbahKata: (indeks: number) => void;
}) {
  return (
    <motion.figure
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.14 }}
      className="bg-card/95 border-border relative overflow-hidden rounded-3xl border p-4 shadow-xl shadow-black/8 backdrop-blur-xs sm:p-5"
      aria-label="Pratinjau interaktif sesi membaca: tekan simulasi atau klik kata untuk mencoba koreksi."
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-brand-ink text-[11px] font-bold tracking-wide uppercase">
            Coba klik kata atau simulasi
          </p>
          <p className="font-heading text-ink truncate text-sm font-extrabold">
            Liburan di Pulau Kecil · Kelas 3
          </p>
        </div>
        <button
          type="button"
          onClick={onMulai}
          aria-label={sedangSimulasi ? "Simulasi sedang berjalan" : "Putar simulasi sorotan kata"}
          className="bg-warm hover:bg-warm/90 focus-visible:ring-ring inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-bold text-white transition-colors outline-none focus-visible:ring-2"
        >
          {sedangSimulasi ? (
            <>
              <RotateCcw className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              Membaca…
            </>
          ) : (
            <>
              <Play className="size-3.5 fill-current" aria-hidden="true" />
              Simulasi
            </>
          )}
        </button>
      </div>

      <SampulCerita
        id="b0a7e5a0-0000-4000-8000-000000000005"
        judul="Liburan di Pulau Kecil"
        jenjang={3}
        ukuran="spanduk"
        prioritas
        className="mb-3.5"
      />

      <p className="font-reading flex flex-wrap gap-x-1.5 gap-y-1.5 text-base leading-relaxed sm:text-lg">
        {KATA_DEMO_BERANDA.map((item, i) => {
          const aktif = i < indeksTampil;
          const label: Label = aktif ? labelKata[i] : "belum_dibaca";
          const sedangDibaca = sedangSimulasi && i === indeksTampil;
          return (
            <button
              key={i}
              type="button"
              onClick={() => onUbahKata(i)}
              aria-label={`${item.kata}: ${NAMA_LABEL[label]}. Klik untuk ubah`}
              className={cn(
                "focus-visible:ring-ring cursor-pointer rounded-lg px-1.5 py-0.5 transition-colors outline-none focus-visible:ring-2",
                GAYA_LABEL[label],
                sedangDibaca && "bg-brand-soft ring-brand/50 ring-2",
                !sedangSimulasi && "hover:bg-secondary",
              )}
            >
              {item.kata}
            </button>
          );
        })}
      </p>

      <div className="bg-secondary/75 mt-4 grid grid-cols-3 gap-2 rounded-2xl p-2.5 text-center">
        <div>
          <p className="font-heading text-brand text-xl font-extrabold tabular-nums sm:text-2xl">
            {stat.kcpm}
          </p>
          <p className="text-muted-foreground text-[11px] font-semibold">KCPM</p>
        </div>
        <div>
          <p className="font-heading text-sky-ink text-xl font-extrabold tabular-nums sm:text-2xl">
            {stat.akurasi}%
          </p>
          <p className="text-muted-foreground text-[11px] font-semibold">Akurasi</p>
        </div>
        <div className="flex flex-col items-center justify-center">
          <span
            className="inline-flex items-center gap-0.5"
            aria-label={`${stat.bintang} dari 3 bintang`}
          >
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                aria-hidden="true"
                className={cn(
                  "size-4 sm:size-5",
                  n <= stat.bintang
                    ? "fill-bintang text-bintang-tepi"
                    : "text-muted-foreground/40 fill-none",
                )}
              />
            ))}
          </span>
          <p className="text-muted-foreground mt-0.5 text-[11px] font-semibold">Bintang</p>
        </div>
      </div>

      <figcaption className="text-muted-foreground mt-2.5 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
        {(["benar", "salah", "terlewat"] as const).map((l) => (
          <span key={l} className="inline-flex items-center gap-1.5">
            <span className={cn("font-reading text-xs", GAYA_LABEL[l])}>kata</span>
            {NAMA_LABEL[l]}
          </span>
        ))}
      </figcaption>
    </motion.figure>
  );
}

/** Kotak pojok buku mini di samping maskot kelinci (pengganti tempat sampah pada gambar referensi). */
function RakBukuMini({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 84" className={className} aria-hidden="true">
      {/* Kotak buku hijau */}
      <rect x="6" y="24" width="46" height="54" rx="8" fill="var(--brand)" />
      <rect x="12" y="16" width="12" height="14" rx="2" fill="var(--bintang)" />
      <rect x="26" y="13" width="11" height="17" rx="2" fill="#FFFFFF" />
      <rect x="39" y="18" width="9" height="12" rx="2" fill="var(--warm)" />
      <rect x="13" y="34" width="32" height="22" rx="4" fill="#FFFFFF" opacity="0.22" />
      {/* Kotak buku oranye */}
      <rect x="60" y="30" width="48" height="48" rx="8" fill="var(--warm)" />
      <rect x="66" y="21" width="12" height="14" rx="2" fill="#FFFFFF" />
      <rect x="80" y="18" width="12" height="17" rx="2" fill="var(--sky-brand)" />
      <rect x="67" y="40" width="34" height="18" rx="4" fill="#FFFFFF" opacity="0.22" />
    </svg>
  );
}

/** Kupu-kupu kecil melayang lembut di langit hero (otomatis diam bila reduced-motion aktif). */
function KupuKupuMelayang() {
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 48 36"
      className="pointer-events-none absolute top-28 left-[44%] hidden w-9 lg:block"
      animate={{ y: [0, -10, 4, -6, 0], x: [0, 12, 4, -8, 0] }}
      transition={{ duration: 7.5, repeat: Infinity, ease: "easeInOut" }}
    >
      <ellipse cx="16" cy="14" rx="11" ry="8" transform="rotate(-22 16 14)" fill="var(--bintang)" />
      <ellipse cx="32" cy="14" rx="11" ry="8" transform="rotate(22 32 14)" fill="var(--bintang)" />
      <ellipse cx="18" cy="23" rx="7" ry="6" transform="rotate(18 18 23)" fill="var(--warm)" />
      <ellipse cx="30" cy="23" rx="7" ry="6" transform="rotate(-18 30 23)" fill="var(--warm)" />
      <rect x="22.5" y="10" width="3" height="16" rx="1.5" fill="var(--ink)" />
    </motion.svg>
  );
}
