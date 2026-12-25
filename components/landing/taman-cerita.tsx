"use client";

import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { Hand, RotateCcw, Shuffle, Star } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { CardStack } from "@/components/reactbits/card-stack";
import { SplitText } from "@/components/reactbits/split-text";
import { GAYA_NADA } from "@/constants/ilustrasi-cerita";
import { KARTU_TAMAN_CERITA } from "@/constants/taman-cerita";
import { cn } from "@/lib/utils";

export function TamanCerita() {
  const [urutan, setUrutan] = useState<string[]>(() => KARTU_TAMAN_CERITA.map((k) => k.id));
  const [dipilihIdx, setDipilihIdx] = useState<number[]>([]);
  const [skorPoin, setSkorPoin] = useState(0);
  const [selesaiIds, setSelesaiIds] = useState<string[]>([]);

  const ceritaAktif = KARTU_TAMAN_CERITA.find((k) => k.id === urutan[0]) ?? KARTU_TAMAN_CERITA[0];
  const jawaban = dipilihIdx.map((idx) => ceritaAktif.hurufAcak[idx]).join("");
  const benar = jawaban === ceritaAktif.kataKunci;
  const penuhSalah = jawaban.length === ceritaAktif.kataKunci.length && !benar;

  const geserCerita = () => {
    setUrutan((prev) => [...prev.slice(1), prev[0]]);
    setDipilihIdx([]);
  };

  const tekanHuruf = (idx: number) => {
    if (benar) return;
    if (dipilihIdx.includes(idx)) {
      setDipilihIdx((prev) => prev.filter((x) => x !== idx));
      return;
    }
    if (dipilihIdx.length >= ceritaAktif.kataKunci.length) return;
    const baru = [...dipilihIdx, idx];
    setDipilihIdx(baru);
    const kataBaru = baru.map((i) => ceritaAktif.hurufAcak[i]).join("");
    if (kataBaru === ceritaAktif.kataKunci && !selesaiIds.includes(ceritaAktif.id)) {
      setSelesaiIds((prev) => [...prev, ceritaAktif.id]);
      setSkorPoin((p) => p + 10);
    }
  };

  const stackItems = KARTU_TAMAN_CERITA.map((c) => {
    const nada = GAYA_NADA[c.nada];
    return {
      id: c.id,
      konten: (
        <div className="bg-card border-border flex h-full flex-col overflow-hidden rounded-3xl border-2 p-3 shadow-lg shadow-black/8">
          <div className="relative overflow-hidden rounded-2xl border">
            <Image src={c.src} alt={c.alt} width={640} height={360} draggable={false} className="aspect-[16/10] w-full object-cover" />
            <span className={cn("absolute top-2.5 left-2.5 rounded-full px-3 py-0.5 text-xs font-bold shadow-xs", nada.latar, nada.teks)}>
              {c.jenjang}
            </span>
          </div>
          <div className="flex flex-1 flex-col justify-between p-2.5 pt-3">
            <div>
              <h3 className="font-heading text-ink text-lg font-bold">{c.judul}</h3>
              <p className="font-reading text-muted-foreground mt-1 line-clamp-3 text-sm leading-relaxed">{c.cuplikan}</p>
            </div>
            <p className="text-brand-ink mt-2 flex items-center gap-1.5 text-xs font-bold">
              <Hand className="size-3.5" aria-hidden="true" /> Geser atau klik kartu untuk cerita berikutnya
            </p>
          </div>
        </div>
      ),
    };
  });

  return (
    <MotionConfig reducedMotion="user">
      <section id="taman-cerita" aria-labelledby="judul-taman-cerita" className="bg-warm-soft/55 border-border scroll-mt-24 border-y py-14 md:py-20">
        <div className="mx-auto w-full max-w-6xl space-y-10 px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-1.5">
              <h2 id="judul-taman-cerita" className="font-heading text-ink text-3xl font-bold tracking-[-0.025em] text-balance sm:text-4xl">
                <SplitText text="Geser kartu cerita & mainkan susun kata!" />
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base">
                Pilih cerita dari tumpukan kartu, lalu susun hurufnya untuk mengumpulkan poin.
              </p>
            </div>
            <div className="bg-card border-border inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold shadow-xs">
              <Star className="fill-bintang text-bintang-tepi size-5" aria-hidden="true" />
              <span className="text-ink tabular-nums">{skorPoin} Poin Main</span>
            </div>
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.05fr]">
            <div className="space-y-4">
              <CardStack items={stackItems} urutan={urutan} onGeserBerikut={geserCerita} height={350} />
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={geserCerita}
                  className="bg-card border-border hover:border-brand/50 focus-visible:ring-ring inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border px-5 text-xs font-bold shadow-xs transition-colors outline-none focus-visible:ring-2"
                >
                  <Shuffle className="text-brand size-3.5" aria-hidden="true" />
                  Ganti cerita berikutnya
                </button>
              </div>
            </div>

            <div className="bg-card border-border space-y-5 rounded-3xl border p-6 shadow-sm sm:p-7">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-brand-ink text-xs font-semibold">Tebak Kata · {ceritaAktif.judul}</p>
                  <p className="font-heading text-ink text-lg font-bold">{ceritaAktif.petunjuk}</p>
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
                {Array.from({ length: ceritaAktif.kataKunci.length }).map((_, slotIdx) => {
                  const idxHuruf = dipilihIdx[slotIdx];
                  const huruf = idxHuruf !== undefined ? ceritaAktif.hurufAcak[idxHuruf] : "";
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
                {ceritaAktif.hurufAcak.map((huruf, idx) => {
                  const terpakai = dipilihIdx.includes(idx);
                  return (
                    <motion.button
                      key={`${ceritaAktif.id}-${idx}`}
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
                  <motion.div key="benar" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="bg-brand-soft border-brand/30 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3">
                    <p className="text-brand-ink flex items-center gap-2 text-sm font-bold">
                      <Star className="fill-bintang text-bintang-tepi size-5" aria-hidden="true" />
                      Hebat! Kata “{ceritaAktif.kataKunci}” benar (+10 Poin)!
                    </p>
                    <button type="button" onClick={geserCerita} className="bg-brand hover:bg-brand/90 h-9 cursor-pointer rounded-full px-4 text-xs font-bold text-white transition-colors">
                      Cerita selanjutnya →
                    </button>
                  </motion.div>
                ) : penuhSalah ? (
                  <motion.p key="salah" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-warm-ink text-center text-xs font-semibold">
                    Belum pas, klik huruf di kotak atas untuk mencoba susunan lain!
                  </motion.p>
                ) : (
                  <p key="hint" className="text-muted-foreground text-center text-xs">Ketuk huruf-huruf di atas untuk menyusun kata dari cerita!</p>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
