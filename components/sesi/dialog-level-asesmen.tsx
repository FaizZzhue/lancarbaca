"use client";

import { BookOpen, Check, Flag, Mic, Star } from "lucide-react";
import { Magnet } from "@/components/reactbits/magnet";
import { ShinyText } from "@/components/reactbits/shiny-text";
import { IkonHewanLevel } from "@/components/sesi/ikon-hewan-level";
import { SampulCerita } from "@/components/teks/sampul-cerita";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { HEWAN_LEVEL, TAHAP_BACA_BSKAP } from "@/constants/asesmen";
import { cn } from "@/lib/utils";
import type { LevelBacaan } from "@/types/asesmen";

interface DialogLevelAsesmenProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  namaSiswa: string;
  level: LevelBacaan | null;
  onMulai: () => void;
}

/** Kartu detail level yang muncul saat hewan pada peta diklik, siap langsung mulai membaca di mobile & desktop. */
export function DialogLevelAsesmen({ open, onOpenChange, namaSiswa, level, onMulai }: DialogLevelAsesmenProps) {
  if (!level) return null;
  const tahap = TAHAP_BACA_BSKAP[level.teks.jenjang] ?? TAHAP_BACA_BSKAP[1];
  const hewan = HEWAN_LEVEL[(level.level - 1) % HEWAN_LEVEL.length];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden rounded-3xl p-0 sm:max-w-md">
        <div className="space-y-4 p-5 sm:p-6">
          <DialogHeader className="sr-only">
            <DialogTitle>Level {level.level}: {level.teks.judul}</DialogTitle>
            <DialogDescription>Detail bacaan untuk {namaSiswa}.</DialogDescription>
          </DialogHeader>

          <div className="bg-card border-brand/45 flex items-center gap-3.5 rounded-3xl border-2 px-4 py-3.5 shadow-xs">
            <span
              className={cn(
                "flex size-12 shrink-0 items-center justify-center rounded-full shadow-xs",
                level.selesai ? "bg-brand text-white" : "bg-warm text-white",
              )}
            >
              {level.selesai ? (
                <Check className="size-6 stroke-[2.5]" aria-hidden="true" />
              ) : (
                <Flag className="size-5" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-muted-foreground text-xs font-bold uppercase tracking-wider">
                  Level {level.level} · {tahap.kode}
                </span>
                <span className="inline-flex items-center gap-0.5" aria-label={`${level.bintang} dari 3 bintang`}>
                  {[1, 2, 3].map((n) => (
                    <Star
                      key={n}
                      aria-hidden="true"
                      className={cn(
                        "size-4",
                        n <= level.bintang
                          ? "fill-bintang text-bintang-tepi"
                          : "text-muted-foreground/35 fill-none",
                      )}
                    />
                  ))}
                </span>
              </div>
              <p className="font-heading text-ink truncate text-lg font-extrabold">
                {level.teks.judul}
              </p>
              <p className="text-muted-foreground text-xs font-medium">
                {level.selesai
                  ? `${level.kcpmTerbaik} KCPM · +${level.poin} poin`
                  : `${level.teks.jumlah_kata} kata · Tahap ${tahap.nama}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <SampulCerita
              id={level.teks.id}
              judul={level.teks.judul}
              jenjang={level.teks.jenjang}
              ukuran="kecil"
              className="w-28 shrink-0"
            />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className={cn("inline-flex size-8 items-center justify-center rounded-full", hewan.latar)}>
                  <IkonHewanLevel jenis={hewan.jenis} className="size-6" />
                </span>
                <span className="text-ink text-xs font-bold">
                  Sahabat {hewan.nama} · {namaSiswa}
                </span>
              </div>
              <p className="text-muted-foreground flex items-center gap-1 text-xs leading-relaxed">
                <BookOpen className="size-3.5 shrink-0" aria-hidden="true" />
                {level.selesai && !level.lulus
                  ? "Raih minimal 2 bintang di level ini untuk membuka level berikutnya!"
                  : "Baca nyaring selama 60 detik dan raih minimal 2 bintang untuk lanjut!"}
              </p>
            </div>
          </div>

          <Magnet strength={0.14} className="w-full">
            <Button
              size="lg"
              onClick={() => {
                onOpenChange(false);
                onMulai();
              }}
              className="bg-warm hover:bg-warm/90 h-12 w-full rounded-full text-base font-bold text-white shadow-sm"
            >
              <Mic className="size-4" aria-hidden="true" />
              <ShinyText text={level.selesai ? `Ulangi Level ${level.level}` : `Mulai Level ${level.level}`} />
            </Button>
          </Magnet>
        </div>
      </DialogContent>
    </Dialog>
  );
}
