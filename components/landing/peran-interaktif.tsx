"use client";

import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { ArrowRight, CheckCircle2, Cloud, HeartHandshake, Mic, Smile, Sparkles, Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { MaskotKelinci } from "@/components/landing/maskot-kancil";
import { BounceCards } from "@/components/reactbits/bounce-cards";
import { Magnet } from "@/components/reactbits/magnet";
import { SplitText } from "@/components/reactbits/split-text";
import { SpotlightCard } from "@/components/reactbits/spotlight-card";
import { Button } from "@/components/ui/button";
import { DAFTAR_PERAN } from "@/constants/taman-cerita";
import { cn } from "@/lib/utils";
import type { PeranId } from "@/types/landing";

const IKON_PERAN = { anak: Smile, ortu: HeartHandshake, belajar: Sparkles } as const;

export function PeranInteraktif() {
  const [peran, setPeran] = useState<PeranId>("anak");
  const detail = DAFTAR_PERAN.find((d) => d.id === peran) ?? DAFTAR_PERAN[0];
  const IkonAktif = IKON_PERAN[detail.id];

  return (
    <MotionConfig reducedMotion="user">
      <section id="manfaat" aria-labelledby="judul-manfaat" className="mx-auto w-full max-w-6xl scroll-mt-24 space-y-8 px-4 py-14 md:py-20">
        <div className="flex flex-col items-center gap-5 text-center">
          <h2 id="judul-manfaat" className="font-heading text-ink max-w-2xl text-3xl font-bold tracking-[-0.025em] text-balance sm:text-4xl">
            <SplitText text="Manfaat yang ditawarkan LancarBaca" className="justify-center" />
          </h2>

          <div role="tablist" aria-label="Pilih topik informasi" className="bg-card border-border inline-flex flex-wrap justify-center gap-1.5 rounded-full border p-1.5 shadow-xs">
            {DAFTAR_PERAN.map((item) => {
              const Ikon = IKON_PERAN[item.id];
              const aktif = item.id === peran;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={aktif}
                  onClick={() => setPeran(item.id)}
                  className={cn(
                    "focus-visible:ring-ring inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-5 text-sm font-bold transition-colors outline-none focus-visible:ring-2",
                    aktif ? "bg-brand text-white" : "text-muted-foreground hover:bg-secondary hover:text-ink",
                  )}
                >
                  <Ikon className="size-4" aria-hidden="true" />
                  {item.tab}
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={detail.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
          >
            <SpotlightCard className={cn("border-border rounded-3xl border p-5 shadow-xs sm:p-9", detail.latar)}>
              <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_1.08fr]">
                <div className="min-w-0 space-y-4">
                  <div className={cn("inline-flex items-center gap-2 text-sm font-semibold", detail.teks)}>
                    <IkonAktif className="size-4" aria-hidden="true" />
                    <span>{detail.badge}</span>
                  </div>
                  <h3 className="font-heading text-ink text-2xl font-bold tracking-[-0.02em] text-balance sm:text-3xl">
                    {detail.judul}
                  </h3>
                  <p className="text-muted-foreground text-base leading-relaxed">{detail.ringkas}</p>
                  <ul className="space-y-2.5 pt-1">
                    {detail.poin.map((teks) => (
                      <li key={teks} className="bg-card/90 border-border flex items-start gap-2.5 rounded-2xl border p-3.5 text-sm shadow-xs">
                        <CheckCircle2 className="text-brand mt-0.5 size-4 shrink-0" aria-hidden="true" />
                        <span className="text-ink font-medium">{teks}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-card/75 border-border/80 relative flex min-w-0 flex-col items-center justify-between gap-5 overflow-hidden rounded-3xl border p-5 shadow-xs backdrop-blur-xs sm:p-6">
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                    <motion.div
                      animate={{ x: [0, 14, 0] }}
                      transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                      className="text-brand/10 absolute top-3 left-4"
                    >
                      <Cloud className="size-12 fill-current" />
                    </motion.div>
                    <motion.div
                      animate={{ scale: [1, 1.18, 1], rotate: [0, 10, 0] }}
                      transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                      className="text-bintang-tepi/50 absolute top-4 right-5"
                    >
                      <Star className="fill-bintang/70 size-6" />
                    </motion.div>
                  </div>

                  <div className="relative flex w-full items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <MaskotKelinci className="w-12 shrink-0" />
                      <div>
                        <p className="font-heading text-ink text-sm font-bold">Koleksi Cerita Bergambar</p>
                        <p className="text-muted-foreground text-xs">Seru dibaca bersama setiap hari</p>
                      </div>
                    </div>
                  </div>

                  <div className="relative w-full">
                    <BounceCards items={detail.kartu} />
                  </div>

                  <div className="relative grid w-full gap-2.5 sm:grid-cols-2">
                    {detail.sorotan.map((s) => (
                      <div key={s.judul} className="bg-card border-border/80 rounded-2xl border px-3.5 py-2.5 shadow-2xs">
                        <p className="font-heading text-ink text-xs font-bold">{s.judul}</p>
                        <p className="text-muted-foreground mt-0.5 text-[11px]">{s.isi}</p>
                      </div>
                    ))}
                  </div>

                  <Magnet strength={0.14} className="relative w-full">
                    <Button asChild className="bg-warm hover:bg-warm/90 h-11 w-full rounded-full font-bold text-white shadow-xs">
                      <Link href="/coba">
                        <Mic className="size-4" aria-hidden="true" />
                        Coba Latihan Suara Gratis
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    </Button>
                  </Magnet>
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        </AnimatePresence>
      </section>
    </MotionConfig>
  );
}
