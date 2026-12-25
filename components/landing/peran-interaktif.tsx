"use client";

import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { CheckCircle2, HeartHandshake, Smile, Sparkles } from "lucide-react";
import { useState } from "react";
import { BounceCards } from "@/components/reactbits/bounce-cards";
import { SplitText } from "@/components/reactbits/split-text";
import { DAFTAR_PERAN } from "@/constants/taman-cerita";
import type { PeranId } from "@/types/landing";
import { cn } from "@/lib/utils";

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
            <SplitText text="Menyenangkan untuk anak, menenangkan untuk orang tua." className="justify-center" />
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
            className={cn("border-border space-y-6 overflow-hidden rounded-3xl border p-5 sm:p-10", detail.latar)}
          >
            <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.1fr]">
              <div className="min-w-0 space-y-4">
                <div className={cn("inline-flex items-center gap-2 text-sm font-semibold", detail.teks)}>
                  <IkonAktif className="size-4" aria-hidden="true" />
                  <span>{detail.badge}</span>
                </div>
                <h3 className="font-heading text-ink text-2xl font-bold tracking-[-0.02em] text-balance sm:text-3xl">{detail.judul}</h3>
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

              <div className="flex min-w-0 flex-col items-center">
                <BounceCards items={detail.kartu} />
                <p className="text-muted-foreground text-xs font-medium">Arahkan kursor atau ketuk kartu untuk memantulkan cerita!</p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>
    </MotionConfig>
  );
}
