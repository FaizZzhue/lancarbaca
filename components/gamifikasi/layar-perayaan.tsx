"use client";

import { motion, MotionConfig } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Perayaan } from "@/lib/gamifikasi";
import { IkonBintang } from "./bintang";
import { Lencana } from "./lencana";
import { MaskotBuku } from "./maskot-buku";

const WARNA_KONFETI = ["#d10005", "#fbbf24", "#3b6fb6", "#15803d"];
/** Posisi tetap (bukan acak) agar hasil render server dan peramban sama. */
const KONFETI = Array.from({ length: 28 }, (_, i) => ({
  kiri: (i * 37 + 5) % 100,
  tunda: 0.5 + ((i * 13) % 12) / 10,
  lama: 2.4 + ((i * 7) % 10) / 8,
  putar: ((i * 53) % 360) + 180,
  geser: ((i * 29) % 80) - 40,
  warna: WARNA_KONFETI[i % WARNA_KONFETI.length],
  bulat: i % 3 === 0,
}));

const JEDA_BINTANG = 0.45;

/**
 * Layar penuh untuk siswa setelah hasil disimpan (F10). Isinya dihitung server dari skor
 * tersimpan. Konfeti hilang dan animasi gerak dimatikan bila perangkat meminta gerak dikurangi.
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
  const setelahBintang = 0.4 + bintang * JEDA_BINTANG;

  return (
    <MotionConfig reducedMotion="user">
      <main className="bg-perayaan text-ink font-reading relative flex min-h-dvh flex-col px-4 pt-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden"
        >
          {KONFETI.map((k, i) => (
            <motion.span
              key={i}
              className="absolute -top-6 block"
              style={{
                left: `${k.kiri}%`,
                width: k.bulat ? 12 : 10,
                height: k.bulat ? 12 : 16,
                borderRadius: k.bulat ? 999 : 3,
                backgroundColor: k.warna,
              }}
              initial={{ y: "-5vh", x: 0, rotate: 0, opacity: 1 }}
              animate={{ y: "110vh", x: k.geser, rotate: k.putar, opacity: [1, 1, 0] }}
              transition={{ duration: k.lama, delay: k.tunda, ease: "easeIn" }}
            />
          ))}
        </div>

        <div className="relative flex justify-end">
          <Button asChild variant="ghost" className="h-11 font-sans">
            <Link href={lanjut} replace>
              Lewati
            </Link>
          </Button>
        </div>

        <div className="relative mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-5 pb-4 text-center">
          <MaskotBuku className="w-28 sm:w-32" />
          <h1 className="text-4xl font-bold break-words sm:text-6xl">{nama}</h1>

          <div
            role="img"
            aria-label={`Mendapat ${bintang} dari 3 bintang`}
            className="flex items-end justify-center gap-2 sm:gap-4"
          >
            {[1, 2, 3].map((n) => {
              const ukuran = n === 2 ? "size-24 sm:size-32" : "size-20 sm:size-28";
              return n <= bintang ? (
                <motion.span
                  key={n}
                  initial={{ scale: 0, rotate: -40, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 14,
                    delay: 0.4 + (n - 1) * JEDA_BINTANG,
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

          <p className="text-xl leading-relaxed font-medium text-balance sm:text-2xl">{pesan}</p>

          {lencanaBaru.length > 0 && (
            <motion.section
              aria-label="Lencana baru"
              className="w-full rounded-3xl bg-white p-5"
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: setelahBintang, duration: 0.4 }}
            >
              <h2 className="mb-4 text-lg font-semibold">
                {lencanaBaru.length === 1 ? "Lencana baru!" : `${lencanaBaru.length} lencana baru!`}
              </h2>
              <ul className="mx-auto grid w-fit gap-4 sm:grid-cols-2 sm:gap-x-8">
                {lencanaBaru.map((kode) => (
                  <li key={kode} className="sm:only:col-span-2">
                    <Lencana kode={kode} besar />
                  </li>
                ))}
              </ul>
            </motion.section>
          )}
        </div>

        {/* Selalu terlihat, juga saat lencananya banyak di layar kecil. */}
        <div className="bg-perayaan/95 sticky bottom-0 z-10 -mx-4 flex justify-center px-4 py-3">
          <Button asChild className="h-14 w-full rounded-full px-10 text-lg sm:w-64">
            <Link href={lanjut} replace>
              Lanjut <ArrowRight className="size-5" />
            </Link>
          </Button>
        </div>
      </main>
    </MotionConfig>
  );
}
