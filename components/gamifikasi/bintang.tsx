import { Star } from "lucide-react";
import type { JumlahBintang } from "@/lib/gamifikasi";
import { cn } from "@/lib/utils";

/** Satu ikon bintang; bintang yang belum diperoleh hanya berupa garis tepi. */
export function IkonBintang({ isi = true, className }: { isi?: boolean; className?: string }) {
  return (
    <Star
      aria-hidden="true"
      className={cn(
        "size-4 shrink-0",
        isi ? "fill-bintang text-bintang-tepi" : "text-muted-foreground/60 fill-none",
        className,
      )}
    />
  );
}

/** Bintang satu sesi (1–3) dengan keterangan untuk pembaca layar. */
export function BarisBintang({
  jumlah,
  className,
  ukuran,
}: {
  jumlah: JumlahBintang;
  className?: string;
  ukuran?: string;
}) {
  return (
    <span
      role="img"
      aria-label={`${jumlah} dari 3 bintang`}
      className={cn("inline-flex items-center gap-0.5", className)}
    >
      {[1, 2, 3].map((n) => (
        <IkonBintang key={n} isi={n <= jumlah} className={ukuran} />
      ))}
    </span>
  );
}
