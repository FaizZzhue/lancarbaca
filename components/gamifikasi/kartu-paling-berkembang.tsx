import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { SiswaBerkembang } from "@/types/gamifikasi";
import { cn } from "@/lib/utils";

interface KartuPalingBerkembangProps {
  siswa: SiswaBerkembang[];
  besar?: boolean;
}

/** Siswa dengan kemajuan terbesar dibandingkan dirinya sendiri, tanpa nomor urut. */
export function KartuPalingBerkembang({ siswa, besar }: KartuPalingBerkembangProps) {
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
              <li key={s.id} className={cn("flex items-center justify-between gap-4", besar ? "py-4" : "py-2")}>
                {besar ? (
                  <span className="font-reading min-w-0 truncate font-semibold">{s.nama}</span>
                ) : (
                  <Link href={`/siswa/${s.id}`} className="min-w-0 truncate font-medium hover:underline">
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
