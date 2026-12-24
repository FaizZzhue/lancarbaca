"use client";

import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { Brain, Compass, Heart, Mic, Star, Volume2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CountUp } from "@/components/reactbits/count-up";
import { Magnet } from "@/components/reactbits/magnet";
import { SplitText } from "@/components/reactbits/split-text";
import { TiltedCard } from "@/components/reactbits/tilted-card";
import { Button } from "@/components/ui/button";
import { GAYA_NADA } from "@/lib/ilustrasi-cerita";
import { FAKTA_SERU_MEMBACA, PILIHAN_MENIT_BACA } from "@/lib/taman-cerita";
import { cn } from "@/lib/utils";

const IKON_FAKTA = [Brain, Volume2, Compass, Heart] as const;

export function FaktaSeruMembaca() {
  const [terbukaIds, setTerbukaIds] = useState<string[]>([FAKTA_SERU_MEMBACA[0].id]);
  const [menitDipilih, setMenitDipilih] = useState<number>(10);
  const infoMenit = PILIHAN_MENIT_BACA.find((m) => m.menit === menitDipilih) ?? PILIHAN_MENIT_BACA[1];

  const toggleKartu = (id: string) =>
    setTerbukaIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <MotionConfig reducedMotion="user">
      <section id="fakta-seru" aria-labelledby="judul-fakta-seru" className="mx-auto w-full max-w-6xl scroll-mt-24 space-y-8 px-4 py-14 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <h2 id="judul-fakta-seru" className="font-heading text-ink text-3xl font-bold tracking-[-0.025em] text-balance sm:text-4xl">
              <SplitText text="Rahasia seru membaca dengan suara nyaring!" />
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base">
              Ketuk kartu-kartu di bawah untuk membuka rahasianya, lalu lihat seberapa banyak cerita yang bisa kamu tamatkan dalam sebulan.
            </p>
          </div>
          <span className="bg-card border-border inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-bold shadow-xs">
            <Star className="fill-bintang text-bintang-tepi size-4" aria-hidden="true" />
            <span className="tabular-nums">{terbukaIds.length} / {FAKTA_SERU_MEMBACA.length} rahasia terbuka</span>
          </span>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {FAKTA_SERU_MEMBACA.map((item, idx) => {
              const Ikon = IKON_FAKTA[idx];
              const nada = GAYA_NADA[item.nada];
              const terbuka = terbukaIds.includes(item.id);
              return (
                <TiltedCard key={item.id} maxTilt={7} scaleOnHover={1.02}>
                  <button
                    type="button"
                    onClick={() => toggleKartu(item.id)}
                    aria-expanded={terbuka}
                    className={cn(
                      "focus-visible:ring-ring flex h-full w-full cursor-pointer flex-col justify-between gap-3 rounded-3xl border p-5 text-left transition-colors outline-none focus-visible:ring-2",
                      terbuka ? `${nada.latar} border-brand/35 shadow-sm` : "bg-card border-border hover:border-brand/40 shadow-xs",
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-2xl", terbuka ? "bg-card shadow-xs" : nada.latar, nada.teks)}>
                        <Ikon className="size-5" aria-hidden="true" />
                      </span>
                      <span className="bg-card/85 text-muted-foreground rounded-full px-2.5 py-0.5 text-[11px] font-bold">
                        {terbuka ? "Terbuka" : "Ketuk!"}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="font-heading text-ink text-lg font-bold">{item.judul}</h3>
                      <AnimatePresence mode="wait">
                        {terbuka ? (
                          <motion.p key="rahasia" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.22 }} className="text-ink/85 text-sm leading-relaxed">
                            {item.rahasia}
                          </motion.p>
                        ) : (
                          <motion.p key="singkat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-muted-foreground text-xs font-medium">
                            {item.singkat}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </button>
                </TiltedCard>
              );
            })}
          </div>

          <div className="lg:col-span-5">
            <TiltedCard maxTilt={5} scaleOnHover={1.01}>
              <div className="bg-hero-banner flex h-full flex-col justify-between gap-5 rounded-3xl p-6 text-white shadow-sm">
                <div className="space-y-3">
                  <h3 className="font-heading text-2xl font-bold tracking-[-0.02em]">Mau latihan berapa menit setiap hari?</h3>
                  <div className="flex gap-2" role="tablist" aria-label="Pilih durasi membaca per hari">
                    {PILIHAN_MENIT_BACA.map((opt) => (
                      <button
                        key={opt.menit}
                        type="button"
                        role="tab"
                        aria-selected={menitDipilih === opt.menit}
                        onClick={() => setMenitDipilih(opt.menit)}
                        className={cn(
                          "focus-visible:ring-ring h-10 flex-1 cursor-pointer rounded-full text-xs font-bold transition-colors outline-none focus-visible:ring-2",
                          menitDipilih === opt.menit ? "bg-bintang text-ink shadow-xs" : "bg-white/15 text-white hover:bg-white/25",
                        )}
                      >
                        {opt.menit} menit
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-2xl bg-white/10 p-4 text-center">
                  <div>
                    <p className="font-heading text-bintang text-3xl font-bold tabular-nums">
                      <CountUp key={`c-${infoMenit.menit}`} to={infoMenit.ceritaBulan} />
                    </p>
                    <p className="text-xs font-medium text-white/85">cerita / bulan</p>
                  </div>
                  <div>
                    <p className="font-heading text-3xl font-bold text-white tabular-nums">
                      <CountUp key={`k-${infoMenit.menit}`} to={infoMenit.kataBulan} suffix="+" />
                    </p>
                    <p className="text-xs font-medium text-white/85">kata terbaca / bulan</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <p className="text-bintang text-xs font-bold">Gelar kamu: {infoMenit.gelar}</p>
                    <p className="text-sm leading-relaxed text-white/90">{infoMenit.pesan}</p>
                  </div>
                  <Magnet className="w-full">
                    <Button asChild size="lg" className="bg-warm hover:bg-warm/90 h-11 w-full rounded-full text-sm font-bold text-white">
                      <Link href="/coba">
                        <Mic className="size-4" aria-hidden="true" />
                        Coba baca 1 menit sekarang!
                      </Link>
                    </Button>
                  </Magnet>
                </div>
              </div>
            </TiltedCard>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
