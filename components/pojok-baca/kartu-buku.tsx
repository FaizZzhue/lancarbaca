"use client";

import { motion } from "framer-motion";
import { ArrowRight, Bookmark } from "lucide-react";
import { SampulBuku } from "@/components/pojok-baca/sampul-buku";
import { SpotlightCard } from "@/components/reactbits/spotlight-card";
import { TiltedCard } from "@/components/reactbits/tilted-card";
import { labelJenjang, tautanLisensi } from "@/lib/buku";
import { SUMBER_BUKU } from "@/constants/buku";
import type { Buku } from "@/types/domain";
import { cn } from "@/lib/utils";

interface KartuBukuProps {
  buku: Buku;
  indeks: number;
  tersimpan: boolean;
  onToggleSimpan: (id: string) => void;
  onPratinjau: (buku: Buku) => void;
}

export function KartuBuku({ buku, indeks, tersimpan, onToggleSimpan, onPratinjau }: KartuBukuProps) {
  const urlLisensi = buku.lisensi ? tautanLisensi(buku.lisensi) : null;

  return (
    <motion.li initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24, delay: Math.min(indeks * 0.03, 0.24) }}>
      <TiltedCard maxTilt={5} scaleOnHover={1.015}>
        <SpotlightCard className="bg-card border-border flex h-full flex-col rounded-2xl border p-3 shadow-xs">
          <div className="relative">
            <button
              type="button"
              onClick={() => onPratinjau(buku)}
              aria-label={`Lihat rincian ${buku.judul}`}
              className="focus-visible:ring-ring block w-full cursor-pointer rounded-xl text-left outline-none focus-visible:ring-2"
            >
              <SampulBuku judul={buku.judul} url={buku.sampul_url} className="rounded-xl" />
            </button>
            <button
              type="button"
              onClick={() => onToggleSimpan(buku.id)}
              aria-pressed={tersimpan}
              aria-label={tersimpan ? `Hapus ${buku.judul} dari simpanan` : `Simpan ${buku.judul}`}
              className={cn(
                "focus-visible:ring-ring absolute top-2 right-2 flex size-8 cursor-pointer items-center justify-center rounded-full shadow-sm transition-colors outline-none focus-visible:ring-2",
                tersimpan ? "bg-warm text-white" : "bg-card/90 text-ink hover:bg-card",
              )}
            >
              <Bookmark className={cn("size-3.5", tersimpan && "fill-current")} aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 flex flex-1 flex-col gap-1 px-0.5">
            <p className="text-brand-ink text-[11px] font-semibold">
              {labelJenjang(buku.jenjang_min, buku.jenjang_maks)} · {SUMBER_BUKU[buku.sumber].label}
            </p>
            <h3 className="font-heading text-ink line-clamp-2 text-base leading-snug font-bold tracking-[-0.015em]">
              <button type="button" onClick={() => onPratinjau(buku)} className="hover:text-brand cursor-pointer text-left transition-colors">
                {buku.judul}
              </button>
            </h3>
            {buku.penulis && <p className="text-muted-foreground line-clamp-1 text-xs">{buku.penulis}</p>}
          </div>

          <div className="border-border/70 mt-3 flex items-center justify-between gap-2 border-t pt-2.5">
            <span className="text-muted-foreground truncate text-[11px]">
              {buku.lisensi ? (
                urlLisensi ? (
                  <a href={urlLisensi} target="_blank" rel="noopener noreferrer" className="underline">{buku.lisensi}</a>
                ) : (
                  buku.lisensi
                )
              ) : (
                buku.bahasa
              )}
            </span>
            <a
              href={buku.tautan_baca}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-ink hover:text-brand focus-visible:ring-ring inline-flex shrink-0 items-center gap-1 rounded-md text-xs font-bold transition-colors outline-none focus-visible:ring-2"
            >
              Baca <ArrowRight className="size-3.5" aria-hidden="true" />
              <span className="sr-only">: {buku.judul} (tab baru)</span>
            </a>
          </div>
        </SpotlightCard>
      </TiltedCard>
    </motion.li>
  );
}
