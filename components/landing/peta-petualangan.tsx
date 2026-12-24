"use client";

import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { BookOpen, FileBarChart2, Mic, Sparkles } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface PosPetualangan {
  id: string;
  nomor: string;
  judul: string;
  ringkas: string;
  deskripsi: string;
  ilustrasi: string;
  alt: string;
  label: string;
  latar: string;
  teks: string;
}

const POS_PETUALANGAN: readonly PosPetualangan[] = [
  {
    id: "pilih",
    nomor: "01",
    judul: "Pilih Cerita Bergambar",
    ringkas: "Sesuai jenjang kelas 1–6",
    deskripsi:
      "Guru memilih siswa dan cerita bergambar dari bank teks bawaan atau teks buatan sendiri. Tidak perlu menyiapkan lembar fotokopi.",
    ilustrasi: "/ilustrasi/cerita-pagi-taman.jpg",
    alt: "Ilustrasi cerita anak menyiram bunga di taman pagi",
    label: "Bank Teks & Jenjang",
    latar: "bg-brand-soft",
    teks: "text-brand-ink",
  },
  {
    id: "baca",
    nomor: "02",
    judul: "Baca Nyaring 60 Detik",
    ringkas: "Sorotan kata langsung di layar",
    deskripsi:
      "Anak membaca cerita dengan huruf Lexend besar yang bisa diatur ukurannya. Peramban mendengarkan dan menyorot tiap kata secara langsung tanpa menyimpan rekaman audio.",
    ilustrasi: "/ilustrasi/cerita-pulau-kecil.jpg",
    alt: "Ilustrasi cerita liburan di pulau kecil",
    label: "Web Speech API id-ID",
    latar: "bg-sky-soft",
    teks: "text-sky-ink",
  },
  {
    id: "bintang",
    nomor: "03",
    judul: "Koreksi & Raih Bintang",
    ringkas: "KCPM & lencana pribadi",
    deskripsi:
      "Guru cukup klik kata bila ingin mengoreksi penilaian mesin. Setelah disimpan, siswa disambut perayaan bintang dan lencana atas kemajuannya sendiri—tanpa dibanding-bandingkan.",
    ilustrasi: "/ilustrasi/cerita-lampu-surya.jpg",
    alt: "Ilustrasi anak-anak membaca di balai desa",
    label: "Gamifikasi Positif",
    latar: "bg-warm-soft",
    teks: "text-warm-ink",
  },
  {
    id: "laporan",
    nomor: "04",
    judul: "Dasbor & Laporan Orang Tua",
    ringkas: "Pantau kelas & bagikan tautan",
    deskripsi:
      "Semua hasil otomatis masuk ke grafik KCPM kelas. Guru dapat mengekspor rekap CSV atau mengirim tautan laporan baca-saja ke orang tua lewat WhatsApp.",
    ilustrasi: "/ilustrasi/cerita-umum.jpg",
    alt: "Ilustrasi anak membaca buku cerita di taman",
    label: "Pelaporan Ringkas",
    latar: "bg-lavender-soft",
    teks: "text-lavender-ink",
  },
] as const;

const IKON_POS = [BookOpen, Mic, Sparkles, FileBarChart2] as const;

/** Peta interaktif 4 pos petualangan membaca (pengganti kotak langkah 4 kolom lama). */
export function PetaPetualangan() {
  const [aktifIdx, setAktifIdx] = useState(0);
  const pos = POS_PETUALANGAN[aktifIdx];

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="cara-kerja"
        aria-labelledby="judul-peta"
        className="mx-auto w-full max-w-6xl scroll-mt-24 space-y-8 px-4 py-14 md:py-20"
      >
        <div className="mx-auto max-w-2xl space-y-2.5 text-center">
          <p className="bg-brand-soft text-brand-ink inline-flex rounded-full px-4 py-1 text-xs font-bold tracking-wide uppercase">
            Peta Petualangan
          </p>
          <h2
            id="judul-peta"
            className="font-heading text-ink text-3xl font-extrabold text-balance sm:text-4xl"
          >
            Empat pos seru dalam dua menit asesmen.
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base">
            Klik tiap pos di bawah untuk melihat bagaimana anak, guru, dan orang tua terhubung.
          </p>
        </div>

        {/* Jalur pos bergaya papan petualangan */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="border-brand/30 absolute top-7 right-12 left-12 hidden border-t-2 border-dashed lg:block"
          />
          <ol className="relative grid grid-cols-2 gap-3 lg:grid-cols-4">
            {POS_PETUALANGAN.map((item, i) => {
              const Ikon = IKON_POS[i];
              const dipilih = i === aktifIdx;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => setAktifIdx(i)}
                    aria-pressed={dipilih}
                    className={cn(
                      "focus-visible:ring-ring flex w-full cursor-pointer flex-col items-center gap-2.5 rounded-3xl border p-4 text-center transition-colors outline-none focus-visible:ring-2",
                      dipilih
                        ? "border-brand bg-card shadow-md shadow-black/5"
                        : "border-border bg-card/70 hover:bg-card",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-12 items-center justify-center rounded-2xl transition-transform",
                        dipilih ? "bg-brand scale-105 text-white" : `${item.latar} ${item.teks}`,
                      )}
                    >
                      <Ikon className="size-5" aria-hidden="true" />
                    </span>
                    <div className="space-y-0.5">
                      <p className="font-heading text-ink text-sm font-bold">{item.judul}</p>
                      <p className="text-muted-foreground text-xs">{item.ringkas}</p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Panggung pratinjau pos terpilih */}
        <AnimatePresence mode="wait">
          <motion.div
            key={pos.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="bg-card border-border grid items-center gap-6 overflow-hidden rounded-3xl border p-5 shadow-sm sm:p-7 md:grid-cols-[1.05fr_1fr]"
          >
            <div className="relative overflow-hidden rounded-2xl border">
              <Image
                src={pos.ilustrasi}
                alt={pos.alt}
                width={720}
                height={405}
                className="aspect-[16/10] h-full w-full object-cover"
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    "inline-flex rounded-full px-3.5 py-1 text-xs font-bold",
                    pos.latar,
                    pos.teks,
                  )}
                >
                  Pos {pos.nomor} · {pos.label}
                </span>
              </div>
              <h3 className="font-heading text-ink text-2xl font-extrabold sm:text-3xl">
                {pos.judul}
              </h3>
              <p className="text-muted-foreground text-base leading-relaxed">{pos.deskripsi}</p>
              <div className="flex gap-2 pt-1">
                {POS_PETUALANGAN.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setAktifIdx(idx)}
                    aria-label={`Buka Pos ${p.nomor}: ${p.judul}`}
                    className={cn(
                      "h-2.5 cursor-pointer rounded-full transition-[width,background-color]",
                      idx === aktifIdx ? "bg-brand w-8" : "bg-border w-2.5 hover:bg-brand/40",
                    )}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>
    </MotionConfig>
  );
}
