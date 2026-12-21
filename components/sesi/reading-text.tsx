"use client";

import { Check } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { LABEL_KOREKSI, type Label, type LabelKoreksi, type RefToken } from "@/lib/scoring";
import { cn } from "@/lib/utils";

export interface KataTampil extends RefToken {
  label?: Label;
  dikoreksiGuru?: boolean;
  kataTerbaca?: string | null;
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
  /** Bila diisi, setiap kata menjadi tombol yang membuka pilihan label (koreksi guru). */
  onLabelChange?: (urutan: number, label: LabelKoreksi) => void;
  className?: string;
}

export function ReadingText({
  words,
  posisiAktif,
  ukuran = "besar",
  onLabelChange,
  className,
}: ReadingTextProps) {
  const refs = useRef(new Map<number, HTMLElement>());
  const [terbuka, setTerbuka] = useState<number | null>(null);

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
            if (onLabelChange) {
              return (
                <Popover
                  key={w.urutan}
                  open={terbuka === w.urutan}
                  onOpenChange={(buka) => setTerbuka(buka ? w.urutan : null)}
                >
                  <PopoverTrigger asChild>
                    <button
                      ref={simpan}
                      type="button"
                      aria-label={`${w.tampil}: ${NAMA_LABEL[label]}${w.dikoreksiGuru ? ", dikoreksi guru" : ""}. Ubah penilaian`}
                      className={cn(
                        kelas,
                        "hover:bg-secondary focus-visible:ring-ring data-[state=open]:bg-secondary cursor-pointer outline-none focus-visible:ring-2",
                      )}
                    >
                      {w.tampil}
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-1.5" align="center">
                    <p className="text-muted-foreground px-2 pt-1 pb-1.5 text-xs">
                      “{w.tampil}”
                      {w.kataTerbaca && w.label === "salah" ? ` terdengar “${w.kataTerbaca}”` : ""}
                    </p>
                    <div
                      role="group"
                      aria-label={`Penilaian kata ${w.tampil}`}
                      className="flex gap-1"
                    >
                      {LABEL_KOREKSI.map((l) => (
                        <button
                          key={l}
                          type="button"
                          aria-pressed={label === l}
                          onClick={() => {
                            onLabelChange(w.urutan, l);
                            setTerbuka(null);
                          }}
                          className={cn(
                            "hover:bg-secondary focus-visible:ring-ring flex min-h-11 items-center gap-1.5 rounded-md px-3 text-sm font-medium outline-none focus-visible:ring-2",
                            label === l && "bg-secondary",
                          )}
                        >
                          {label === l && <Check className="size-4" aria-hidden="true" />}
                          <span className={cn("font-reading", GAYA_LABEL[l])}>{NAMA_LABEL[l]}</span>
                        </button>
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>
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
