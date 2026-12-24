"use client";

import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { CheckCircle2, GraduationCap, HeartHandshake, Smile } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

type PeranId = "anak" | "guru" | "ortu";

interface DetailPeran {
  id: PeranId;
  tab: string;
  judul: string;
  ringkas: string;
  poin: readonly string[];
  badge: string;
  latar: string;
  teks: string;
}

const DAFTAR_PERAN: readonly DetailPeran[] = [
  {
    id: "anak",
    tab: "Untuk Anak",
    judul: "Membaca terasa seperti petualangan cerita",
    ringkas:
      "Tanpa rasa takut dinilai atau dibanding-bandingkan dengan teman. Anak cukup menikmati cerita dan mengumpulkan bintang kemajuannya sendiri.",
    poin: [
      "Cerita bergambar dengan huruf Lexend besar yang bisa diperbesar atau diperkecil.",
      "Sorotan kata lembut saat membaca nyaring selama satu menit.",
      "Layar perayaan bintang dan lencana pribadi setiap kali selesai membaca.",
    ],
    badge: "Tanpa akun siswa · Tanpa ranking",
    latar: "bg-warm-soft",
    teks: "text-warm-ink",
  },
  {
    id: "guru",
    tab: "Untuk Guru",
    judul: "Asesmen satu kelas rapi tanpa lembar coretan",
    ringkas:
      "Fokus mendampingi anak, bukan sibuk memegang stopwatch dan menghitung kata satu per satu di kertas.",
    poin: [
      "Skor KCPM & akurasi langsung jadi; guru dapat klik kata untuk koreksi sebelum simpan.",
      "Dasbor visual menampilkan grafik KCPM, distribusi target, dan siswa yang perlu bantuan.",
      "Target KCPM bawaan kelas 2–4 berbasis penelitian (66, 81, 122) + ekspor CSV sekali klik.",
    ],
    badge: "Hemat waktu · Skor terverifikasi server",
    latar: "bg-brand-soft",
    teks: "text-brand-ink",
  },
  {
    id: "ortu",
    tab: "Untuk Orang Tua",
    judul: "Pelaporan perkembangan yang hangat & tanpa login",
    ringkas:
      "Orang tua tidak perlu membuat akun atau mengunduh aplikasi—cukup buka tautan laporan aman yang dibagikan guru.",
    poin: [
      "Menampilkan KCPM, akurasi, bintang, lencana, dan grafik perkembangan anak sendiri.",
      "Daftar kata yang perlu dilatih bersama di rumah beserta saran latihan singkat.",
      "Privasi terjaga: tautan punya masa berlaku, bisa dicabut guru, dan tanpa data siswa lain.",
    ],
    badge: "Khusus pelaporan · Baca-saja via tautan",
    latar: "bg-sky-soft",
    teks: "text-sky-ink",
  },
] as const;

const IKON_PERAN = {
  anak: Smile,
  guru: GraduationCap,
  ortu: HeartHandshake,
} as const;

/** Pengalih peran interaktif Anak / Guru / Orang Tua (mengganti blok manfaat lama). */
export function PeranInteraktif() {
  const [peran, setPeran] = useState<PeranId>("anak");
  const detail = DAFTAR_PERAN.find((d) => d.id === peran) ?? DAFTAR_PERAN[0];
  const IkonAktif = IKON_PERAN[detail.id];

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="manfaat"
        aria-labelledby="judul-manfaat"
        className="mx-auto w-full max-w-6xl scroll-mt-24 space-y-8 px-4 py-14 md:py-20"
      >
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="max-w-2xl space-y-2.5">
            <p className="bg-warm-soft text-warm-ink inline-flex rounded-full px-4 py-1 text-xs font-bold tracking-wide uppercase">
              Dirancang untuk semua
            </p>
            <h2
              id="judul-manfaat"
              className="font-heading text-ink text-3xl font-extrabold text-balance sm:text-4xl"
            >
              Satu aplikasi yang lembut untuk anak, guru, dan orang tua.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Pilih peran pengguna"
            className="bg-card border-border inline-flex flex-wrap justify-center gap-1.5 rounded-full border p-1.5 shadow-xs"
          >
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
                    aktif
                      ? "bg-brand text-white"
                      : "text-muted-foreground hover:bg-secondary hover:text-ink",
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
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className={cn(
              "border-border grid gap-6 rounded-3xl border p-6 sm:p-10 lg:grid-cols-[1fr_1.15fr]",
              detail.latar,
            )}
          >
            <div className="space-y-4">
              <span
                className={cn(
                  "bg-card inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold shadow-xs",
                  detail.teks,
                )}
              >
                <IkonAktif className="size-4" aria-hidden="true" />
                {detail.badge}
              </span>
              <h3 className="font-heading text-ink text-2xl font-extrabold text-balance sm:text-3xl">
                {detail.judul}
              </h3>
              <p className="text-muted-foreground text-base leading-relaxed">{detail.ringkas}</p>
            </div>

            <ul className="space-y-3">
              {detail.poin.map((teks) => (
                <li
                  key={teks}
                  className="bg-card border-border flex items-start gap-3 rounded-2xl border p-4 text-sm leading-relaxed shadow-xs"
                >
                  <CheckCircle2
                    className="text-brand mt-0.5 size-5 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-ink font-medium">{teks}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </section>
    </MotionConfig>
  );
}
