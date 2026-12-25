import { BookHeart, Crosshair, Flag, Footprints, TrendingUp, Trophy } from "lucide-react";
import { LENCANA } from "@/constants/gamifikasi";
import type { KodeLencana } from "@/types/gamifikasi";
import { cn } from "@/lib/utils";

const IKON: Record<KodeLencana, typeof Flag> = {
  "langkah-pertama": Footprints,
  "rekor-baru": Trophy,
  "akurasi-emas": Crosshair,
  "naik-terus": TrendingUp,
  "rajin-membaca": BookHeart,
  "capai-target": Flag,
};

/** Lencana berupa ikon, nama, dan syaratnya. */
export function Lencana({
  kode,
  baru,
  besar,
}: {
  kode: KodeLencana;
  baru?: boolean;
  besar?: boolean;
}) {
  const Ikon = IKON[kode];
  const { nama, syarat } = LENCANA[kode];
  return (
    <div className="flex items-center gap-3">
      <span
        className={cn(
          "border-bintang-tepi bg-bintang text-ink flex shrink-0 items-center justify-center rounded-full border-2",
          besar ? "size-14" : "size-10",
        )}
      >
        <Ikon className={besar ? "size-7" : "size-5"} aria-hidden="true" />
      </span>
      <span className="min-w-0 text-left">
        <span className={cn("block font-semibold", besar && "font-reading text-lg")}>
          {nama}
          {baru && (
            <span className="bg-ink ml-2 rounded-full px-2 py-0.5 align-middle text-xs font-semibold text-white">
              Baru
            </span>
          )}
        </span>
        <span className={cn("text-muted-foreground block", besar ? "text-sm" : "text-xs")}>
          {syarat}
        </span>
      </span>
    </div>
  );
}
