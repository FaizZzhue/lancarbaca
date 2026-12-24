"use client";

import { motion, MotionConfig } from "framer-motion";
import { Clock, TrendingUp } from "lucide-react";

/**
 * Infografis visual ringkas tentang urgensi asesmen membaca nyaring
 * (pengganti 3 kotak teks datar pada template beranda lama).
 */
export function InfografisLiterasi() {
  return (
    <MotionConfig reducedMotion="user">
      <section
        id="masalah"
        aria-labelledby="judul-masalah"
        className="bg-secondary/55 border-border scroll-mt-24 border-y py-14 md:py-20"
      >
        <div className="mx-auto w-full max-w-6xl space-y-8 px-4">
          <div className="max-w-2xl space-y-2.5">
            <p className="bg-sky-soft text-sky-ink inline-flex rounded-full px-4 py-1 text-xs font-bold tracking-wide uppercase">
              Fakta Literasi SD
            </p>
            <h2
              id="judul-masalah"
              className="font-heading text-ink text-3xl font-extrabold text-balance sm:text-4xl"
            >
              Kenapa kelancaran membaca perlu dipantau sejak dini?
            </h2>
          </div>

          <div className="grid gap-4 lg:grid-cols-12">
            {/* Kartu perbandingan visual PISA 2022 */}
            <div className="bg-card border-border flex flex-col justify-between gap-5 rounded-3xl border p-6 lg:col-span-7">
              <div className="space-y-1.5">
                <p className="text-sky-ink text-xs font-bold tracking-wide uppercase">
                  Kemahiran Membaca Minimum · PISA 2022
                </p>
                <h3 className="font-heading text-ink text-xl font-extrabold">
                  Baru 1 dari 4 siswa Indonesia mencapai Level 2 membaca
                </h3>
              </div>

              <div className="space-y-4">
                <BarPerbandingan label="Indonesia" nilai={25} warna="bg-warm" catatan="25%" />
                <BarPerbandingan
                  label="Rata-rata OECD"
                  nilai={74}
                  warna="bg-brand"
                  catatan="74%"
                />
              </div>

              <p className="text-muted-foreground text-xs">
                Sumber: OECD (2023). Pemantauan membaca nyaring rutin sejak SD membantu guru
                mendeteksi kendala lebih awal.
              </p>
            </div>

            {/* Kolom kanan: dua kartu bento visual */}
            <div className="grid gap-4 lg:col-span-5">
              <div className="bg-brand-soft/80 border-border flex items-start gap-4 rounded-3xl border p-6">
                <span className="bg-card text-brand flex size-12 shrink-0 items-center justify-center rounded-2xl shadow-xs">
                  <Clock className="size-6" aria-hidden="true" />
                </span>
                <div className="space-y-1.5">
                  <p className="text-brand-ink text-xs font-bold tracking-wide uppercase">
                    Efisiensi Guru
                  </p>
                  <p className="font-heading text-ink text-2xl font-extrabold">
                    &gt; 1 jam → 2 menit/siswa
                  </p>
                  <p className="text-muted-foreground text-sm">
                    Tanpa stopwatch dan coretan kertas manual; rekap satu kelas langsung siap di
                    dasbor.
                  </p>
                </div>
              </div>

              <div className="bg-warm-soft/80 border-border flex items-start gap-4 rounded-3xl border p-6">
                <span className="bg-card text-warm-ink flex size-12 shrink-0 items-center justify-center rounded-2xl shadow-xs">
                  <TrendingUp className="size-6" aria-hidden="true" />
                </span>
                <div className="space-y-1.5">
                  <p className="text-warm-ink text-xs font-bold tracking-wide uppercase">
                    Bank Dunia · Hata dkk. (2024)
                  </p>
                  <p className="font-heading text-ink text-2xl font-extrabold">
                    ±10,6 bulan ketertinggalan
                  </p>
                  <p className="text-muted-foreground text-sm">
                    Target acuan awal KCPM: <strong>Kelas 2 = 66</strong> ·{" "}
                    <strong>Kelas 3 = 81</strong> · <strong>Kelas 4 = 122</strong> (Kusumaningtyas
                    dkk., 2025).
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

function BarPerbandingan({
  label,
  nilai,
  warna,
  catatan,
}: {
  label: string;
  nilai: number;
  warna: string;
  catatan: string;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm font-semibold">
        <span className="text-ink">{label}</span>
        <span className="font-heading text-ink font-extrabold tabular-nums">{catatan}</span>
      </div>
      <div className="bg-secondary h-4 overflow-hidden rounded-full">
        <motion.div
          className={`h-full rounded-full ${warna}`}
          initial={{ width: 0 }}
          whileInView={{ width: `${nilai}%` }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}
