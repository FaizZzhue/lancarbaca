"use client";

import { motion, MotionConfig } from "framer-motion";
import { Check, Cloud, Flag, Lock, Plus, Star, Trophy } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { MaskotKelinci } from "@/components/landing/maskot-kancil";
import { RollingCounter } from "@/components/reactbits/rolling-counter";
import { SpotlightCard } from "@/components/reactbits/spotlight-card";
import { DialogLevelAsesmen } from "@/components/sesi/dialog-level-asesmen";
import { IkonHewanLevel } from "@/components/sesi/ikon-hewan-level";
import { PemilihSiswaLevel } from "@/components/sesi/pemilih-siswa-level";
import { HEWAN_LEVEL, KOORDINAT_JALUR_X, POSISI_JALUR_KELAS, TAHAP_BACA_BSKAP } from "@/constants/asesmen";
import { formatLabelKelas } from "@/lib/level-asesmen";
import { cn } from "@/lib/utils";
import type { LevelBacaan, RingkasanPetaSiswa } from "@/types/asesmen";
import type { SiswaRingkas } from "@/types/domain";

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
  const [dialogTerbuka, setDialogTerbuka] = useState(false);
  const persen = peta.levels.length > 0 ? Math.round((peta.jumlahSelesai / peta.levels.length) * 100) : 0;
  const tahapKelas = TAHAP_BACA_BSKAP[jenjang] ?? TAHAP_BACA_BSKAP[1];
  const labelKelas = formatLabelKelas(namaKelas, jenjang);

  const bukaLevel = (item: LevelBacaan) => {
    if (item.terkunci) {
      toast.info(`Raih minimal 2 bintang di Level ${item.level - 1} untuk membuka Level ${item.level}!`);
      return;
    }
    onPilihLevel(item);
    setDialogTerbuka(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-5">
        <SpotlightCard className="bg-card border-border rounded-3xl border p-4 shadow-sm sm:p-6">
          <div className="relative space-y-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="space-y-1">
                <p className="text-muted-foreground text-xs font-semibold uppercase tracking-wide">
                  Petualangan Membaca · {labelKelas} · Tahap {tahapKelas.kode} ({tahapKelas.nama})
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
              <span className="text-brand-ink text-xs font-semibold tabular-nums">
                {persen}% selesai · Ketuk hewan untuk mulai
              </span>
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
              className="object-cover object-bottom opacity-70"
            />
            <div className="from-sky-soft/60 via-brand-soft/20 to-brand-soft/55 absolute inset-0 bg-gradient-to-b" />
            <motion.div
              animate={{ x: [0, 24, 0] }}
              transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
              className="text-white/90 absolute top-5 left-8 drop-shadow-xs"
            >
              <Cloud className="size-16 fill-white/85" />
            </motion.div>
            <motion.div
              animate={{ x: [0, -20, 0] }}
              transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
              className="text-white/85 absolute top-18 right-10 drop-shadow-xs"
            >
              <Cloud className="size-12 fill-white/75" />
            </motion.div>
          </div>

          <div className="relative px-4 py-10 sm:px-8 sm:py-12">
            <ol className="relative mx-auto max-w-lg">
              {peta.levels.map((item, idx) => {
                const aktif = item.level === levelAktif.level;
                const posisi = POSISI_JALUR_KELAS[idx % POSISI_JALUR_KELAS.length];
                const hewan = HEWAN_LEVEL[idx % HEWAN_LEVEL.length];
                const tahap = TAHAP_BACA_BSKAP[item.teks.jenjang] ?? TAHAP_BACA_BSKAP[1];
                const adaBerikutnya = idx < peta.levels.length - 1;
                const x1 = KOORDINAT_JALUR_X[idx % KOORDINAT_JALUR_X.length];
                const x2 = KOORDINAT_JALUR_X[(idx + 1) % KOORDINAT_JALUR_X.length];

                return (
                  <li key={item.teks.id} className="flex flex-col">
                    <div className={cn("relative z-10 flex items-center", posisi)}>
                      <div className="relative flex items-center gap-3">
                        {aktif && (
                          <motion.div
                            layoutId="maskot-level-siswa"
                            transition={{ type: "spring", stiffness: 260, damping: 22 }}
                            className="pointer-events-none hidden sm:block"
                          >
                            <MaskotKelinci className="w-15 drop-shadow-sm" />
                          </motion.div>
                        )}

                        <motion.button
                          type="button"
                          whileHover={item.terkunci ? undefined : { scale: 1.07, y: -3 }}
                          whileTap={item.terkunci ? { x: [0, -4, 4, 0] } : { scale: 0.94 }}
                          onClick={() => bukaLevel(item)}
                          aria-disabled={item.terkunci}
                          aria-label={
                            item.terkunci
                              ? `Level ${item.level} terkunci. Raih minimal 2 bintang di Level ${item.level - 1} untuk membukanya.`
                              : `Level ${item.level} ${hewan.nama}: ${item.teks.judul} (${item.bintang} bintang)`
                          }
                          className={cn(
                            "focus-visible:ring-ring group flex flex-col items-center gap-1.5 rounded-3xl p-1 outline-none focus-visible:ring-2",
                            item.terkunci ? "cursor-not-allowed opacity-65" : "cursor-pointer",
                          )}
                        >
                          <div className="flex items-center gap-0.5" aria-hidden="true">
                            {[1, 2, 3].map((n) => (
                              <Star
                                key={n}
                                className={cn(
                                  n === 2 ? "size-5 -translate-y-0.5" : "size-4",
                                  n <= item.bintang
                                    ? "fill-bintang text-bintang-tepi drop-shadow-xs"
                                    : "fill-white/75 text-muted-foreground/35",
                                )}
                              />
                            ))}
                          </div>

                          <div
                            className={cn(
                              "relative flex size-22 items-center justify-center rounded-full border-4 shadow-md transition-shadow sm:size-24",
                              item.terkunci ? "bg-secondary/90 border-border grayscale" : hewan.latar,
                              !item.terkunci &&
                                (aktif
                                  ? "border-warm ring-warm/30 ring-4"
                                  : item.lulus
                                    ? "border-brand"
                                    : "border-white group-hover:border-brand/60"),
                            )}
                          >
                            <IkonHewanLevel jenis={hewan.jenis} className="size-15 sm:size-16" />

                            <span
                              className={cn(
                                "font-heading absolute -right-1 -bottom-1 flex size-7 items-center justify-center rounded-full border-2 border-white text-xs font-extrabold shadow-xs",
                                item.terkunci
                                  ? "bg-muted-foreground text-white"
                                  : item.lulus
                                    ? "bg-brand text-white"
                                    : aktif
                                      ? "bg-warm text-white"
                                      : "bg-ink text-white",
                              )}
                            >
                              {item.terkunci ? (
                                <Lock className="size-3.5" aria-hidden="true" />
                              ) : item.lulus ? (
                                <Check className="size-4 stroke-[2.5]" aria-hidden="true" />
                              ) : (
                                item.level
                              )}
                            </span>
                          </div>

                          <span className="bg-card/90 border-border/80 text-ink rounded-full border px-3 py-0.5 text-[11px] font-bold shadow-xs">
                            Lv. {item.level} · {tahap.kode}
                          </span>
                        </motion.button>
                      </div>
                    </div>

                    {adaBerikutnya && (
                      <svg
                        viewBox="0 0 400 56"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                        className="pointer-events-none -my-2 h-14 w-full overflow-visible"
                      >
                        <path
                          d={`M ${x1} 0 C ${x1} 32, ${x2} 24, ${x2} 56`}
                          fill="none"
                          stroke="var(--brand)"
                          strokeOpacity={item.lulus ? 0.25 : 0.12}
                          strokeWidth="18"
                          strokeLinecap="round"
                        />
                        <path
                          d={`M ${x1} 0 C ${x1} 32, ${x2} 24, ${x2} 56`}
                          fill="none"
                          stroke="var(--brand)"
                          strokeOpacity={item.lulus ? 0.85 : 0.35}
                          strokeWidth="6"
                          strokeDasharray="10 10"
                          strokeLinecap="round"
                        />
                      </svg>
                    )}
                  </li>
                );
              })}
            </ol>

            {peta.levels.length > 0 && peta.levels.length < 6 && (
              <div className="bg-card/95 border-warm/30 mx-auto mt-6 flex max-w-lg flex-col items-center gap-3 rounded-3xl border p-5 text-center shadow-sm">
                <p className="font-heading text-ink text-base font-extrabold">
                  Cerita {labelKelas} baru tersedia {peta.levels.length} dari 6 level
                </p>
                <p className="text-muted-foreground text-xs sm:text-sm">
                  Tambahkan {6 - peta.levels.length} cerita lagi untuk {labelKelas} di Bank Teks agar petualangan membaca lengkap hingga Level 6.
                </p>
                <Link
                  href="/teks/baru"
                  className="bg-brand hover:bg-brand/90 focus-visible:ring-ring inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-xs font-bold text-white transition-colors outline-none focus-visible:ring-2"
                >
                  <Plus className="size-4" aria-hidden="true" /> Tambah Cerita {labelKelas}
                </Link>
              </div>
            )}

            {peta.levels.length >= 6 && peta.jumlahSelesai === peta.levels.length && (
              <div className="bg-card/95 border-brand/30 mx-auto mt-6 flex max-w-lg flex-col items-center gap-3 rounded-3xl border p-5 text-center shadow-sm">
                <p className="font-heading text-ink text-base font-extrabold">
                  Semua cerita {labelKelas} sudah tuntas!
                </p>
                <p className="text-muted-foreground text-xs sm:text-sm">
                  {siswaAktif.nama_panggilan} boleh mengulang level mana saja, atau guru dapat menambahkan cerita baru khusus {labelKelas}.
                </p>
                <Link
                  href="/teks/baru"
                  className="bg-brand hover:bg-brand/90 focus-visible:ring-ring inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-xs font-bold text-white transition-colors outline-none focus-visible:ring-2"
                >
                  <Plus className="size-4" aria-hidden="true" /> Tambah Cerita {labelKelas}
                </Link>
              </div>
            )}
          </div>
        </section>

        <DialogLevelAsesmen
          open={dialogTerbuka}
          onOpenChange={setDialogTerbuka}
          namaSiswa={siswaAktif.nama_panggilan}
          level={levelAktif}
          onMulai={onMulai}
        />
      </div>
    </MotionConfig>
  );
}
