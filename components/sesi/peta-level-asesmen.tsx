"use client";

import { motion, MotionConfig } from "framer-motion";
import { BookOpen, Check, Cloud, Flag, Mic, Sparkles, Star, Trophy } from "lucide-react";
import Image from "next/image";
import { MaskotKelinci } from "@/components/landing/maskot-kancil";
import { Magnet } from "@/components/reactbits/magnet";
import { RollingCounter } from "@/components/reactbits/rolling-counter";
import { ShinyText } from "@/components/reactbits/shiny-text";
import { SpotlightCard } from "@/components/reactbits/spotlight-card";
import { PemilihSiswaLevel } from "@/components/sesi/pemilih-siswa-level";
import { SampulCerita } from "@/components/teks/sampul-cerita";
import { Button } from "@/components/ui/button";
import type { LevelBacaan, RingkasanPetaSiswa } from "@/types/asesmen";
import type { SiswaRingkas } from "@/types/domain";
import { cn } from "@/lib/utils";

interface PetaLevelAsesmenProps {
  namaKelas: string;
  jenjang: number;
  daftarSiswa: readonly SiswaRingkas[];
  siswaAktif: SiswaRingkas;
  peta: RingkasanPetaSiswa;
  levelAktif: LevelBacaan;
  onPilihSiswa: (siswaId: string) => void;
  onPilihLevel: (level: LevelBacaan) => void;
  onMulai: () => void;
}

const POSISI_JALUR = [
  "justify-center",
  "justify-start pl-2 sm:pl-16",
  "justify-center",
  "justify-end pr-2 sm:pr-16",
] as const;

export function PetaLevelAsesmen({
  namaKelas,
  jenjang,
  daftarSiswa,
  siswaAktif,
  peta,
  levelAktif,
  onPilihSiswa,
  onPilihLevel,
  onMulai,
}: PetaLevelAsesmenProps) {
  const persen = peta.levels.length > 0 ? Math.round((peta.jumlahSelesai / peta.levels.length) * 100) : 0;

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-5">
        <SpotlightCard className="bg-card border-border rounded-3xl border p-4 shadow-sm sm:p-6">
          <div className="relative space-y-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="space-y-1">
                <p className="text-muted-foreground text-xs font-semibold uppercase tracking-wide">
                  Petualangan Membaca · Kelas {namaKelas} (Jenjang {jenjang})
                </p>
                <h2 className="font-heading text-ink text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl">
                  {siswaAktif.nama_panggilan}
                </h2>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                <div className="bg-warm-soft/80 rounded-2xl px-3.5 py-2 text-center">
                  <p className="text-warm-ink flex items-center justify-center gap-1 text-[11px] font-semibold">
                    <Trophy className="size-3.5" aria-hidden="true" /> Poin
                  </p>
                  <p className="font-heading text-ink text-lg font-extrabold tabular-nums sm:text-xl">
                    <RollingCounter value={peta.totalPoin} />
                  </p>
                </div>
                <div className="bg-perayaan/80 rounded-2xl px-3.5 py-2 text-center">
                  <p className="text-bintang-tepi flex items-center justify-center gap-1 text-[11px] font-semibold">
                    <Star className="fill-bintang text-bintang-tepi size-3.5" aria-hidden="true" /> Bintang
                  </p>
                  <p className="font-heading text-ink text-lg font-extrabold tabular-nums sm:text-xl">
                    <RollingCounter value={peta.totalBintang} />
                  </p>
                </div>
                <div className="bg-brand-soft/80 rounded-2xl px-3.5 py-2 text-center">
                  <p className="text-brand-ink flex items-center justify-center gap-1 text-[11px] font-semibold">
                    <Flag className="size-3.5" aria-hidden="true" /> Progres
                  </p>
                  <p className="font-heading text-ink text-lg font-extrabold tabular-nums sm:text-xl">
                    {peta.jumlahSelesai}/{peta.levels.length}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <PemilihSiswaLevel
                daftarSiswa={daftarSiswa}
                siswaAktif={siswaAktif}
                onPilihSiswa={onPilihSiswa}
              />
              <span className="text-brand-ink text-xs font-semibold tabular-nums">{persen}% selesai</span>
            </div>

            <div className="bg-secondary/60 border-border/80 flex flex-col items-stretch justify-between gap-4 rounded-2xl border p-3.5 sm:flex-row sm:items-center">
              <div className="flex min-w-0 items-center gap-3.5">
                <SampulCerita
                  id={levelAktif.teks.id}
                  judul={levelAktif.teks.judul}
                  jenjang={levelAktif.teks.jenjang}
                  ukuran="kecil"
                  className="hidden w-28 shrink-0 sm:block"
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="bg-warm text-white rounded-full px-2.5 py-0.5">
                      <ShinyText text={`Level ${levelAktif.level}`} />
                    </span>
                    <span className="text-muted-foreground font-medium">
                      {levelAktif.teks.jumlah_kata} kata · Kelas {levelAktif.teks.jenjang}
                    </span>
                  </div>
                  <p className="font-heading text-ink truncate text-base font-bold sm:text-lg">
                    {levelAktif.teks.judul}
                  </p>
                  <p className="text-muted-foreground flex items-center gap-1 text-xs">
                    <BookOpen className="size-3.5 shrink-0" aria-hidden="true" />
                    {levelAktif.selesai
                      ? `Pernah selesai · ${levelAktif.kcpmTerbaik} KCPM · +${levelAktif.poin} poin`
                      : "Siap dibaca untuk meraih hingga 3 bintang!"}
                  </p>
                </div>
              </div>

              <Magnet strength={0.16} className="shrink-0">
                <Button
                  size="lg"
                  onClick={onMulai}
                  className="bg-warm hover:bg-warm/90 h-12 w-full rounded-full px-6 text-sm font-bold text-white shadow-sm sm:w-auto sm:text-base"
                >
                  <Mic className="size-4" aria-hidden="true" />
                  {levelAktif.selesai ? `Ulangi Level ${levelAktif.level}` : `Mulai Level ${levelAktif.level}`}
                </Button>
              </Magnet>
            </div>
          </div>
        </SpotlightCard>

        <section
          aria-label={`Peta level membaca ${siswaAktif.nama_panggilan}`}
          className="border-border relative overflow-hidden rounded-3xl border shadow-sm"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <Image
              src="/ilustrasi/hero-lanskap.jpg"
              alt=""
              fill
              sizes="(max-width: 1024px) 100vw, 960px"
              className="object-cover object-bottom opacity-35"
            />
            <div className="from-sky-soft/90 via-brand-soft/80 to-brand-soft/90 absolute inset-0 bg-gradient-to-b" />
            <motion.div
              animate={{ x: [0, 24, 0] }}
              transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
              className="text-white/75 absolute top-6 left-8"
            >
              <Cloud className="size-14 fill-white/70" />
            </motion.div>
            <motion.div
              animate={{ x: [0, -20, 0] }}
              transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
              className="text-white/70 absolute top-20 right-10"
            >
              <Cloud className="size-10 fill-white/60" />
            </motion.div>
          </div>

          <div className="relative px-4 py-10 sm:px-8 sm:py-12">
            <div
              aria-hidden="true"
              className="border-brand/35 pointer-events-none absolute inset-y-12 left-1/2 -translate-x-1/2 border-l-[10px] border-dashed"
            />

            <ol className="relative mx-auto max-w-xl space-y-6">
              {peta.levels.map((item, idx) => {
                const aktif = item.level === levelAktif.level;
                const posisi = POSISI_JALUR[idx % POSISI_JALUR.length];
                return (
                  <li key={item.teks.id} className={cn("flex items-center", posisi)}>
                    <div className="relative flex items-center gap-3">
                      {aktif && (
                        <motion.div
                          layoutId="maskot-level-siswa"
                          transition={{ type: "spring", stiffness: 260, damping: 22 }}
                          className="pointer-events-none hidden sm:block"
                        >
                          <MaskotKelinci className="w-16 drop-shadow-sm" />
                        </motion.div>
                      )}

                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.03, y: -2 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => onPilihLevel(item)}
                        aria-pressed={aktif}
                        className={cn(
                          "focus-visible:ring-ring flex max-w-[19rem] cursor-pointer items-center gap-3.5 rounded-3xl border-2 px-4 py-3 text-left shadow-sm backdrop-blur-xs transition-colors outline-none focus-visible:ring-2 sm:max-w-xs",
                          aktif
                            ? "border-warm bg-card ring-warm/25 shadow-md ring-4"
                            : item.selesai
                              ? "border-brand/55 bg-card/95 hover:border-brand"
                              : "border-white/90 bg-card/85 hover:border-brand/50",
                        )}
                      >
                        <span
                          className={cn(
                            "font-heading flex size-12 shrink-0 items-center justify-center rounded-full text-base font-extrabold shadow-xs",
                            item.selesai
                              ? "bg-brand text-white"
                              : aktif
                                ? "bg-warm text-white"
                                : "bg-brand-soft text-brand-ink",
                          )}
                        >
                          {item.selesai ? (
                            <Check className="size-6 stroke-[2.5]" aria-hidden="true" />
                          ) : aktif ? (
                            <Flag className="size-5" aria-hidden="true" />
                          ) : (
                            item.level
                          )}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-muted-foreground text-[11px] font-bold uppercase tracking-wider">
                              Level {item.level}
                            </span>
                            {item.selesai ? (
                              <span className="inline-flex items-center gap-0.5" aria-label={`${item.bintang} bintang`}>
                                {[1, 2, 3].map((n) => (
                                  <Star
                                    key={n}
                                    aria-hidden="true"
                                    className={cn(
                                      "size-3.5",
                                      n <= item.bintang
                                        ? "fill-bintang text-bintang-tepi"
                                        : "text-muted-foreground/35 fill-none",
                                    )}
                                  />
                                ))}
                              </span>
                            ) : aktif ? (
                              <span className="bg-warm-soft text-warm-ink inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold">
                                <Sparkles className="size-2.5" aria-hidden="true" /> Aktif
                              </span>
                            ) : null}
                          </div>

                          <p className="font-heading text-ink truncate text-sm font-bold sm:text-base">
                            {item.teks.judul}
                          </p>
                          <p className="text-muted-foreground truncate text-xs">
                            {item.selesai
                              ? `${item.kcpmTerbaik} KCPM · +${item.poin} poin`
                              : `${item.teks.jumlah_kata} kata · Siap dibaca`}
                          </p>
                        </div>
                      </motion.button>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      </div>
    </MotionConfig>
  );
}
