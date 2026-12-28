"use client";

import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { ArrowRight, RotateCcw, Sparkles } from "lucide-react";
import { useState } from "react";
import { BlurText } from "@/components/reactbits/blur-text";
import { Magnet } from "@/components/reactbits/magnet";
import { SpotlightCard } from "@/components/reactbits/spotlight-card";
import { SampulCerita } from "@/components/teks/sampul-cerita";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { KartuTamanCerita } from "@/types/landing";

interface SusunKataCobaProps {
  teksId: string;
  judul: string;
  jenjang: number;
  soal: KartuTamanCerita;
  onLanjut: () => void;
}

/** Tahap permainan Susun Kata setelah selesai membaca di Mode Coba, sebelum layar perayaan & laporan. */
export function SusunKataCoba({ teksId, judul, jenjang, soal, onLanjut }: SusunKataCobaProps) {
  const [dipilihIdx, setDipilihIdx] = useState<number[]>([]);
  const jawaban = dipilihIdx.map((idx) => soal.hurufAcak[idx]).join("");
  const benar = jawaban === soal.kataKunci;
  const penuhSalah = jawaban.length === soal.kataKunci.length && !benar;

  const tekanHuruf = (idx: number) => {
    if (benar) return;
    if (dipilihIdx.includes(idx)) {
      setDipilihIdx((prev) => prev.filter((x) => x !== idx));
      return;
    }
    if (dipilihIdx.length >= soal.kataKunci.length) return;
    setDipilihIdx((prev) => [...prev, idx]);
  };

  return (
    <MotionConfig reducedMotion="user">
      <SpotlightCard className="bg-card border-border mx-auto max-w-xl rounded-3xl border p-6 shadow-md sm:p-8">
        <div className="relative space-y-6">
          <div className="flex items-center gap-4">
            <SampulCerita id={teksId} judul={judul} jenjang={jenjang} ukuran="kecil" className="hidden w-24 shrink-0 sm:block" />
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-brand-ink text-xs font-bold uppercase tracking-wide">
                Tantangan Susun Kata
              </p>
              <h2 className="font-heading text-ink text-xl font-extrabold sm:text-2xl">
                <BlurText text={soal.petunjuk} />
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setDipilihIdx([])}
              aria-label="Ulangi susunan huruf"
              className="bg-secondary hover:bg-secondary/80 text-muted-foreground hover:text-ink focus-visible:ring-ring inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div aria-label="Slot kata yang disusun" className="flex flex-wrap justify-center gap-2.5 py-2">
            {Array.from({ length: soal.kataKunci.length }).map((_, slotIdx) => {
              const idxHuruf = dipilihIdx[slotIdx];
              const huruf = idxHuruf !== undefined ? soal.hurufAcak[idxHuruf] : "";
              return (
                <motion.button
                  key={slotIdx}
                  type="button"
                  disabled={idxHuruf === undefined || benar}
                  onClick={() => idxHuruf !== undefined && tekanHuruf(idxHuruf)}
                  animate={benar ? { scale: [1, 1.12, 1], y: [0, -6, 0] } : penuhSalah ? { x: [0, -5, 5, -3, 0] } : { scale: huruf ? 1.04 : 1 }}
                  transition={{ duration: 0.35, delay: benar ? slotIdx * 0.05 : 0 }}
                  className={cn(
                    "font-heading flex size-13 items-center justify-center rounded-2xl border-2 text-2xl font-bold transition-colors sm:size-14",
                    benar
                      ? "border-brand bg-brand-soft text-brand-ink"
                      : penuhSalah
                        ? "border-word-salah bg-warm-soft text-word-salah"
                        : huruf
                          ? "border-sky-brand bg-sky-soft text-sky-ink cursor-pointer"
                          : "border-border bg-secondary/40 text-muted-foreground border-dashed",
                  )}
                >
                  {huruf}
                </motion.button>
              );
            })}
          </div>

          <div className="flex flex-wrap justify-center gap-2.5">
            {soal.hurufAcak.map((huruf, idx) => {
              const terpakai = dipilihIdx.includes(idx);
              return (
                <motion.button
                  key={`${soal.id}-${idx}`}
                  type="button"
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.92 }}
                  disabled={terpakai || benar}
                  onClick={() => tekanHuruf(idx)}
                  aria-label={`Huruf ${huruf}`}
                  className={cn(
                    "font-heading focus-visible:ring-ring flex size-12 cursor-pointer items-center justify-center rounded-2xl border text-xl font-bold shadow-xs transition-colors outline-none focus-visible:ring-2 sm:size-13",
                    terpakai ? "border-border bg-secondary text-muted-foreground/40 cursor-default shadow-none" : "border-border bg-background text-ink hover:border-brand hover:bg-brand-soft",
                  )}
                >
                  {huruf}
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {benar ? (
              <motion.div key="benar" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4">
                <div className="bg-brand-soft border-brand/30 rounded-2xl border px-4 py-3 text-center">
                  <p className="text-brand-ink inline-flex items-center gap-2 text-sm font-bold">
                    <Sparkles className="size-4" aria-hidden="true" />
                    Great job! Kamu berhasil menyusun kata “{soal.kataKunci}”!
                  </p>
                </div>
                <Magnet strength={0.14} className="w-full">
                  <Button size="lg" onClick={onLanjut} className="bg-warm hover:bg-warm/90 h-12 w-full rounded-full text-base font-bold text-white">
                    Lanjut rayakan hasilmu! <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                </Magnet>
              </motion.div>
            ) : (
              <div key="belum" className="flex flex-col items-center gap-2 text-center">
                <p className={cn("text-xs font-medium", penuhSalah ? "text-warm-ink font-semibold" : "text-muted-foreground")}>
                  {penuhSalah
                    ? "Belum pas, ketuk huruf di kotak atas untuk mencoba susunan lain!"
                    : "Susun kata kunci dari cerita yang baru kamu baca!"}
                </p>
                <Button type="button" variant="ghost" size="sm" onClick={onLanjut} className="text-muted-foreground hover:text-ink rounded-full text-xs">
                  Lewati langsung ke hasil →
                </Button>
              </div>
            )}
          </AnimatePresence>
        </div>
      </SpotlightCard>
    </MotionConfig>
  );
}
