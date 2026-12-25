import type { JumlahBintang } from "@/types/gamifikasi";
import { cn } from "@/lib/utils";
import { IkonBintang } from "./bintang";

interface BarisBintangProps {
  jumlah: JumlahBintang;
  className?: string;
  ukuran?: string;
}

/** Bintang satu sesi (1–3) dengan keterangan untuk pembaca layar. */
export function BarisBintang({ jumlah, className, ukuran }: BarisBintangProps) {
  return (
    <span role="img" aria-label={`${jumlah} dari 3 bintang`} className={cn("inline-flex items-center gap-0.5", className)}>
      {[1, 2, 3].map((n) => (
        <IkonBintang key={n} isi={n <= jumlah} className={ukuran} />
      ))}
    </span>
  );
}
