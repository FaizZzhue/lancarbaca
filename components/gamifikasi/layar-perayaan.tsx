"use client";

import { motion, MotionConfig } from "framer-motion";
import { ArrowRight, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { BlurText } from "@/components/reactbits/blur-text";
import { ClickSpark } from "@/components/reactbits/click-spark";
import { Magnet } from "@/components/reactbits/magnet";
import { RollingCounter } from "@/components/reactbits/rolling-counter";
import { ShinyText } from "@/components/reactbits/shiny-text";
import { Button } from "@/components/ui/button";
import type { Perayaan } from "@/types/gamifikasi";
import { IkonBintang } from "./bintang";
import { Lencana } from "./lencana";
import { MaskotBuku } from "./maskot-buku";
import { PetasanPerayaan } from "./petasan-perayaan";

const WARNA_KONFETI = [
  "var(--brand)",
  "var(--bintang)",
  "var(--sky-brand)",
  "var(--warm)",
];

/** Posisi deterministik agar hasil render server dan peramban selalu identik. */
const KONFETI = Array.from({ length: 24 }, (_, i) => ({
  kiri: (i * 37 + 6) % 92 + 4,
  atas: (i * 23 + 8) % 85,
  tunda: 0.15 + ((i * 11) % 8) / 10,
  putar: ((i * 47) % 180) - 90,
  warna: WARNA_KONFETI[i % WARNA_KONFETI.length],
  bentuk: i % 3,
}));

const JEDA_BINTANG = 0.35;

/**
 * Layar perayaan setelah hasil disimpan (Gambar 3 + F10):
 * kartu terpusat dengan cincin progres animasi, maskot melompat, bintang, konfeti, dan lencana baru.
 */
export function LayarPerayaan({
  nama,
  perayaan,
  lanjut,
}: {
  nama: string;
  perayaan: Perayaan;
  lanjut: string;
}) {
  const { bintang, lencanaBaru, pesan } = perayaan;
  const setelahBintang = 0.35 + bintang * JEDA_BINTANG;
  const persenCincin = Math.round((bintang / 3) * 100);
  const keliling = 2 * Math.PI * 66;
  const offsetCincin = keliling * (1 - persenCincin / 100);

  return (
    <MotionConfig reducedMotion="user">
      <ClickSpark>
        <PetasanPerayaan />
        <main className="bg-brand-soft/65 text-ink font-reading relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden"
        >
          {KONFETI.map((k, i) => (
            <motion.span
              key={i}
              className="absolute block"
              style={{
                left: `${k.kiri}%`,
                top: `${k.atas}%`,
                width: k.bentuk === 0 ? 12 : 10,
                height: k.bentuk === 0 ? 12 : 16,
                borderRadius: k.bentuk === 0 ? 999 : 3,
                backgroundColor: k.warna,
              }}
              initial={{ scale: 0, rotate: 0, opacity: 0 }}
              animate={{ scale: [0, 1.15, 0.95], rotate: k.putar, opacity: [0, 1, 0.75] }}
              transition={{ duration: 0.9, delay: k.tunda, ease: "easeOut" }}
            />
          ))}
        </div>

        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="bg-card border-border relative z-10 w-full max-w-lg rounded-3xl border p-6 text-center shadow-xl shadow-black/5 sm:p-8"
        >
          <div className="flex justify-end">
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="rounded-full font-sans"
              aria-label="Lewati perayaan"
            >
              <Link href={lanjut} replace>
                <X className="size-5" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="flex flex-col items-center gap-5">
            <div className="relative flex size-40 items-center justify-center">
              <svg viewBox="0 0 152 152" className="absolute inset-0 -rotate-90" aria-hidden="true">
                <circle
                  cx="76"
                  cy="76"
                  r="66"
                  fill="none"
                  stroke="var(--secondary)"
                  strokeWidth="10"
                />
                <motion.circle
                  cx="76"
                  cy="76"
                  r="66"
                  fill="none"
                  stroke="var(--brand)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={keliling}
                  initial={{ strokeDashoffset: keliling }}
                  animate={{ strokeDashoffset: offsetCincin }}
                  transition={{ duration: 0.9, delay: 0.2, ease: "easeOut" }}
                />
              </svg>
              <motion.div
                initial={{ scale: 0.75 }}
                animate={{ scale: [0.75, 1.08, 1] }}
                transition={{ duration: 0.6, delay: 0.15 }}
              >
                <MaskotBuku className="size-28 border-white" />
              </motion.div>
            </div>

            <div className="space-y-1.5">
              <p className="bg-warm-soft text-warm-ink inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-sans text-xs font-bold">
                <Sparkles className="size-3.5" aria-hidden="true" />
                <RollingCounter value={bintang * 100} prefix="+" suffix={"\u00A0Poin"} /> · +{bintang} Bintang
              </p>
              <h1 className="font-heading text-ink text-3xl font-extrabold break-words sm:text-4xl">
                <BlurText text={`Hebat, ${nama}!`} />
              </h1>
            </div>

            <div
              role="img"
              aria-label={`Mendapat ${bintang} dari 3 bintang`}
              className="flex items-end justify-center gap-3"
            >
              {[1, 2, 3].map((n) => {
                const ukuran = n === 2 ? "size-16 sm:size-20" : "size-13 sm:size-16";
                return n <= bintang ? (
                  <motion.span
                    key={n}
                    initial={{ scale: 0, rotate: -35, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 260,
                      damping: 14,
                      delay: 0.35 + (n - 1) * JEDA_BINTANG,
                    }}
                  >
                    <IkonBintang className={`${ukuran} [stroke-width:1.25]`} />
                  </motion.span>
                ) : (
                  <span key={n}>
                    <IkonBintang isi={false} className={`${ukuran} [stroke-width:1]`} />
                  </span>
                );
              })}
            </div>

            <p className="text-muted-foreground max-w-md text-lg leading-relaxed font-medium text-balance">
              {pesan}
            </p>

            {lencanaBaru.length > 0 && (
              <motion.section
                aria-label="Lencana baru"
                className="bg-perayaan border-border w-full rounded-2xl border p-4"
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: setelahBintang, duration: 0.35 }}
              >
                <h2 className="font-heading mb-3 text-sm font-bold">
                  {lencanaBaru.length === 1
                    ? "Lencana baru terbuka!"
                    : `${lencanaBaru.length} lencana baru terbuka!`}
                </h2>
                <ul className="grid gap-3 text-left sm:grid-cols-2">
                  {lencanaBaru.map((kode) => (
                    <li key={kode} className="sm:only:col-span-2">
                      <Lencana kode={kode} />
                    </li>
                  ))}
                </ul>
              </motion.section>
            )}

            <Magnet strength={0.18} className="w-full sm:w-64">
              <Button asChild className="h-12 w-full rounded-full font-sans text-base font-bold">
                <Link href={lanjut} replace>
                  <ShinyText text="Lanjut!" /> <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </Magnet>
          </div>
        </motion.div>
      </main>
      </ClickSpark>
    </MotionConfig>
  );
}
