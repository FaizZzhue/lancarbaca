import Link from "next/link";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { BintangKelas, SiswaBerkembang } from "@/lib/gamifikasi";
import { cn } from "@/lib/utils";
import { IkonBintang } from "./bintang";

const fmtAngka = new Intl.NumberFormat("id-ID");

/** Total bintang bersama bulan ini. Tidak menampilkan sumbangan per siswa. */
export function KartuBintangKelas({
  bintang,
  bulan,
  aksi,
  besar,
}: {
  bintang: BintangKelas;
  bulan: string;
  aksi?: React.ReactNode;
  besar?: boolean;
}) {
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
          <span
            className={cn(
              "font-heading font-extrabold tabular-nums",
              besar ? "text-8xl" : "text-3xl",
            )}
          >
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

/** Siswa dengan kemajuan terbesar dibandingkan dirinya sendiri, tanpa nomor urut. */
export function KartuPalingBerkembang({
  siswa,
  besar,
}: {
  siswa: SiswaBerkembang[];
  besar?: boolean;
}) {
  return (
    <Card className={cn("rounded-3xl", besar && "gap-8 py-10")}>
      <CardHeader className={cn(besar && "px-10")}>
        <CardTitle className={cn(besar && "text-4xl")}>Paling Berkembang</CardTitle>
        <CardDescription className={cn(besar && "text-xl")}>
          Kemajuan membaca dalam 30 hari terakhir, dibandingkan dengan diri sendiri.
        </CardDescription>
      </CardHeader>
      <CardContent className={cn(besar && "px-10")}>
        {siswa.length === 0 ? (
          <p className={cn("text-muted-foreground", besar ? "text-2xl" : "text-sm")}>
            Akan terisi setelah siswa membaca minimal dua kali dalam 30 hari.
          </p>
        ) : (
          <ul className={cn("divide-y", besar && "text-3xl")}>
            {siswa.map((s) => (
              <li
                key={s.id}
                className={cn("flex items-center justify-between gap-4", besar ? "py-4" : "py-2")}
              >
                {besar ? (
                  <span className="font-reading min-w-0 truncate font-semibold">{s.nama}</span>
                ) : (
                  <Link
                    href={`/siswa/${s.id}`}
                    className="min-w-0 truncate font-medium hover:underline"
                  >
                    {s.nama}
                  </Link>
                )}
                <span className="text-word-benar shrink-0 font-semibold tabular-nums">
                  +{s.kenaikan} kata
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
