import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { BintangKelas } from "@/types/gamifikasi";
import { cn } from "@/lib/utils";
import { IkonBintang } from "./bintang";

const fmtAngka = new Intl.NumberFormat("id-ID");

interface KartuBintangKelasProps {
  bintang: BintangKelas;
  bulan: string;
  aksi?: React.ReactNode;
  besar?: boolean;
}

/** Total bintang bersama bulan ini. Tidak menampilkan sumbangan per siswa. */
export function KartuBintangKelas({ bintang, bulan, aksi, besar }: KartuBintangKelasProps) {
  const { total, target, persen } = bintang;
  const sisa = target - total;

  return (
    <Card className={cn("rounded-3xl", besar && "gap-8 py-10")}>
      <CardHeader className={cn(besar && "px-10")}>
        <CardTitle className={cn(besar && "text-4xl")}>Bintang Kelas</CardTitle>
        <CardDescription className={cn(besar && "text-xl")}>
          Dikumpulkan bersama selama {bulan}.
        </CardDescription>
        {aksi && <CardAction>{aksi}</CardAction>}
      </CardHeader>
      <CardContent className={cn("space-y-3", besar && "space-y-6 px-10")}>
        <p className="flex items-center gap-2">
          <IkonBintang className={besar ? "size-20" : "size-8"} />
          <span className={cn("font-heading font-extrabold tabular-nums", besar ? "text-8xl" : "text-3xl")}>
            {fmtAngka.format(total)}
          </span>
          <span className={cn("text-muted-foreground", besar ? "text-3xl" : "text-sm")}>
            dari {fmtAngka.format(target)} bintang
          </span>
        </p>
        <div
          role="progressbar"
          aria-label="Kemajuan bintang kelas"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(persen)}
          className={cn(
            "bg-secondary border-bintang-tepi/40 overflow-hidden rounded-full border",
            besar ? "h-8" : "h-3",
          )}
        >
          <div className="bg-bintang h-full rounded-full" style={{ width: `${persen}%` }} />
        </div>
        <p className={cn("text-muted-foreground", besar ? "text-2xl" : "text-sm")}>
          {target === 0
            ? "Tambahkan siswa untuk mulai mengumpulkan bintang."
            : sisa > 0
              ? `${fmtAngka.format(sisa)} bintang lagi menuju target bersama.`
              : "Target bersama tercapai. Hebat, semuanya!"}
        </p>
      </CardContent>
    </Card>
  );
}
