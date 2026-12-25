"use client";

import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { ArrowRight, BookOpen, Mic, Sparkles, Star, Volume2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { MaskotKelinci } from "@/components/landing/maskot-kancil";
import { Magnet } from "@/components/reactbits/magnet";
import { SplitText } from "@/components/reactbits/split-text";
import { TiltedCard } from "@/components/reactbits/tilted-card";
import { Button } from "@/components/ui/button";
import { POS_PETUALANGAN } from "@/constants/taman-cerita";
import type { PosPetualangan } from "@/types/landing";
import { cn } from "@/lib/utils";

const IKON_POS = [BookOpen, Volume2, Sparkles, Mic] as const;

export function PetaPetualangan() {
  const [aktifIdx, setAktifIdx] = useState(0);
  const [bintangTerkumpul, setBintangTerkumpul] = useState(1);
  const pos = POS_PETUALANGAN[aktifIdx];

  const pilihPos = (idx: number) => {
    setAktifIdx(idx);
    setBintangTerkumpul((prev) => Math.max(prev, idx + 1));
  };

  return (
    <MotionConfig reducedMotion="user">
      <section id="cara-kerja" aria-labelledby="judul-peta" className="mx-auto w-full max-w-6xl scroll-mt-24 space-y-8 px-4 py-14 md:py-20">
        <div className="mx-auto max-w-2xl space-y-2.5 text-center">
          <h2 id="judul-peta" className="font-heading text-ink text-3xl font-bold tracking-[-0.025em] text-balance sm:text-4xl">
            <SplitText text="Klik tiap pos untuk ikut melompat!" className="justify-center" />
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base">
            Ikuti empat langkah seru dari memilih cerita sampai mulai berlatih membaca dengan suara!
          </p>
        </div>

        <div className="bg-brand-soft/65 border-border relative overflow-hidden rounded-3xl border p-5 sm:p-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="bg-card border-border inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold shadow-xs">
              <Star className="fill-bintang text-bintang-tepi size-4" aria-hidden="true" />
              <span className="tabular-nums">{bintangTerkumpul} / 4 pos dijelajahi</span>
            </span>
            <Magnet strength={0.2}>
              <button
                type="button"
                onClick={() => pilihPos((aktifIdx + 1) % POS_PETUALANGAN.length)}
                className="bg-warm hover:bg-warm/90 focus-visible:ring-ring inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-bold text-white shadow-xs transition-colors outline-none focus-visible:ring-2"
              >
                Lompat ke Pos {((aktifIdx + 1) % 4) + 1}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </button>
            </Magnet>
          </div>

          <div className="relative mb-2 hidden h-18 lg:block" aria-hidden="true">
            <div className="border-brand/35 absolute inset-x-[12%] bottom-2 border-b-4 border-dashed" />
            <motion.div
              className="absolute bottom-0 w-16 -translate-x-1/2"
              animate={{ left: `${12.5 + aktifIdx * 25}%`, y: [0, -14, 0] }}
              transition={{ left: { type: "spring", stiffness: 220, damping: 20 }, y: { duration: 0.45 } }}
            >
              <MaskotKelinci className="w-16" />
            </motion.div>
          </div>

          <ol className="relative grid grid-cols-2 gap-3 lg:grid-cols-4">
            {POS_PETUALANGAN.map((item, i) => {
              const Ikon = IKON_POS[i];
              const dipilih = i === aktifIdx;
              return (
                <li key={item.id}>
                  <motion.button
                    type="button"
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => pilihPos(i)}
                    aria-pressed={dipilih}
                    className={cn(
                      "focus-visible:ring-ring relative flex w-full cursor-pointer flex-col items-center gap-2 rounded-2xl border p-4 text-center transition-colors outline-none focus-visible:ring-2",
                      dipilih ? "border-brand bg-card ring-brand/25 shadow-md ring-2" : "border-border bg-card/85 hover:bg-card",
                    )}
                  >
                    <span className={cn("flex size-11 items-center justify-center rounded-2xl", dipilih ? "bg-brand text-white" : `${item.latar} ${item.teks}`)}>
                      <Ikon className="size-5" aria-hidden="true" />
                    </span>
                    <div className="space-y-0.5">
                      <p className="font-heading text-ink text-sm font-bold">{item.nomor}. {item.judul}</p>
                      <p className="text-muted-foreground text-xs">{item.ringkas}</p>
                    </div>
                    {i < bintangTerkumpul && <Star aria-hidden="true" className="fill-bintang text-bintang-tepi absolute top-2.5 right-2.5 size-4" />}
                  </motion.button>
                </li>
              );
            })}
          </ol>
        </div>

        <PanggungPos pos={pos} />
      </section>
    </MotionConfig>
  );
}

function PanggungPos({ pos }: { pos: PosPetualangan }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pos.id}
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className="bg-card border-border grid items-center gap-6 rounded-3xl border p-5 shadow-sm sm:p-8 md:grid-cols-[1.05fr_1fr]"
      >
        <TiltedCard maxTilt={8} scaleOnHover={1.03}>
          <div className="border-border relative overflow-hidden rounded-2xl border shadow-md">
            <Image src={pos.ilustrasi} alt={pos.alt} width={720} height={405} className="aspect-[16/10] h-full w-full object-cover" />
            <span className={cn("absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-bold shadow-xs", pos.latar, pos.teks)}>
              Pos 0{pos.nomor} · {pos.badge}
            </span>
          </div>
        </TiltedCard>

        <div className="space-y-4">
          <h3 className="font-heading text-ink text-2xl font-bold tracking-[-0.02em] sm:text-3xl">{pos.judul}</h3>
          <p className="text-muted-foreground text-base leading-relaxed">{pos.deskripsi}</p>

          {pos.id === "baca" && (
            <div className="bg-sky-soft/75 border-border flex items-center gap-3 rounded-2xl border px-4 py-3">
              <div className="flex items-end gap-1" aria-hidden="true">
                {[14, 24, 18, 28, 16, 22].map((tinggi, k) => (
                  <motion.span key={k} className="bg-sky-brand w-1.5 rounded-full" animate={{ height: [8, tinggi, 10] }} transition={{ duration: 0.9, repeat: Infinity, delay: k * 0.12, ease: "easeInOut" }} />
                ))}
              </div>
              <p className="text-sky-ink text-xs font-semibold">Mendengarkan suara langsung di peramban—tanpa menyimpan rekaman audio.</p>
            </div>
          )}

          {pos.id === "bintang" && (
            <div className="bg-warm-soft/80 border-border flex items-center gap-3 rounded-2xl border px-4 py-3">
              <div className="flex gap-1" aria-hidden="true">
                {[0, 1, 2].map((b) => (
                  <motion.span key={b} animate={{ scale: [1, 1.2, 1], rotate: [0, 8, 0] }} transition={{ duration: 1.8, repeat: Infinity, delay: b * 0.25 }}>
                    <Star className="fill-bintang text-bintang-tepi size-5" />
                  </motion.span>
                ))}
              </div>
              <p className="text-warm-ink text-xs font-semibold">Setiap latihan membuka bintang dan ucapan penyemangat baru!</p>
            </div>
          )}

          {pos.id === "latihan-suara" && (
            <div className="pt-1">
              <Magnet>
                <Button asChild size="lg" className="bg-warm hover:bg-warm/90 h-12 rounded-full px-6 text-base font-bold text-white shadow-sm">
                  <Link href="/coba">
                    <Mic className="size-4" aria-hidden="true" />
                    Mulai Latihan Suara Sekarang
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
              </Magnet>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
