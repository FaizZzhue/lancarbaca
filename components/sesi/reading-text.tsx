"use client";

import { useEffect, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";
import type { Label, RefToken } from "@/lib/scoring";

export interface KataTampil extends RefToken {
  label?: Label;
  dikoreksiGuru?: boolean;
}

export const NAMA_LABEL: Record<Label, string> = {
  benar: "benar",
  salah: "salah",
  terlewat: "terlewat",
  belum_dibaca: "belum dibaca",
};

/**
 * Gaya per status. Setiap status punya penanda selain warna (aksesibilitas):
 * benar = garis bawah tipis, salah = garis bawah bergelombang, terlewat = dicoret.
 */
export const GAYA_LABEL: Record<Label, string> = {
  benar: "text-word-benar underline decoration-word-benar/50 decoration-2 underline-offset-[0.3em]",
  salah:
    "text-word-salah underline decoration-wavy decoration-word-salah decoration-2 underline-offset-[0.3em]",
  terlewat: "text-word-terlewat line-through decoration-word-terlewat decoration-2",
  belum_dibaca: "text-foreground",
};

interface ReadingTextProps {
  words: KataTampil[];
  /** Urutan kata berikutnya yang akan dibaca; diberi penanda posisi dan digulir ke tengah. */
  posisiAktif?: number;
  ukuran?: "besar" | "sedang";
  /** Bila diisi, setiap kata menjadi tombol (dipakai untuk koreksi guru). */
  onWordClick?: (urutan: number) => void;
  className?: string;
}

export function ReadingText({
  words,
  posisiAktif,
  ukuran = "besar",
  onWordClick,
  className,
}: ReadingTextProps) {
  const refs = useRef(new Map<number, HTMLElement>());

  const paragraf = useMemo(() => {
    const out: KataTampil[][] = [];
    for (const w of words) (out[w.paragraf] ??= []).push(w);
    return out.filter(Boolean);
  }, [words]);

  useEffect(() => {
    if (posisiAktif === undefined) return;
    refs.current.get(posisiAktif)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [posisiAktif]);

  return (
    <div
      className={cn(
        "font-reading text-ink space-y-[0.9em]",
        ukuran === "besar"
          ? "text-[1.6rem] leading-[1.9] sm:text-[2rem]"
          : "text-xl leading-[1.8] sm:text-2xl",
        className,
      )}
    >
      {paragraf.map((kata, pi) => (
        <p key={pi} className="flex flex-wrap gap-x-[0.35em]">
          {kata.map((w) => {
            const label = w.label ?? "belum_dibaca";
            const aktif = posisiAktif === w.urutan;
            const kelas = cn(
              "rounded-md px-[0.08em] transition-colors duration-200",
              GAYA_LABEL[label],
              aktif && "bg-accent ring-brand/40 ring-2",
              w.dikoreksiGuru && "bg-muted",
            );
            const simpan = (el: HTMLElement | null) => {
              if (el) refs.current.set(w.urutan, el);
              else refs.current.delete(w.urutan);
            };
            if (onWordClick) {
              return (
                <button
                  key={w.urutan}
                  ref={simpan}
                  type="button"
                  onClick={() => onWordClick(w.urutan)}
                  aria-label={`${w.tampil}: ${NAMA_LABEL[label]}${w.dikoreksiGuru ? ", dikoreksi guru" : ""}`}
                  className={cn(
                    kelas,
                    "hover:bg-secondary focus-visible:ring-ring cursor-pointer outline-none focus-visible:ring-2",
                  )}
                >
                  {w.tampil}
                </button>
              );
            }
            return (
              <span
                key={w.urutan}
                ref={simpan}
                className={kelas}
                aria-current={aktif ? "true" : undefined}
              >
                {w.tampil}
              </span>
            );
          })}
        </p>
      ))}
    </div>
  );
}

/** Keterangan arti warna/penanda. */
export function KeteranganLabel({ className }: { className?: string }) {
  const item: [Label, string][] = [
    ["benar", "Benar"],
    ["salah", "Salah"],
    ["terlewat", "Terlewat"],
  ];
  return (
    <ul className={cn("text-muted-foreground flex flex-wrap gap-x-5 gap-y-1 text-sm", className)}>
      {item.map(([label, nama]) => (
        <li key={label} className="flex items-center gap-1.5">
          <span className={cn("font-reading text-base font-medium", GAYA_LABEL[label])}>kata</span>
          <span>{nama}</span>
        </li>
      ))}
    </ul>
  );
}
