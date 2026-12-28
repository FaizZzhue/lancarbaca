import { BookOpen } from "lucide-react";
import { SpotlightCard } from "@/components/reactbits/spotlight-card";
import { TiltedCard } from "@/components/reactbits/tilted-card";
import { SampulCerita } from "@/components/teks/sampul-cerita";
import { CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { CeritaKelasItem } from "@/types/asesmen";

interface PapanCeritaKelasProps {
  cerita: readonly CeritaKelasItem[];
}

/** Deretan cerita bergambar yang sudah selesai dibaca bersama dengan efek 3D TiltedCard. */
export function PapanCeritaKelas({ cerita }: PapanCeritaKelasProps) {
  return (
    <SpotlightCard spotlightColor="rgba(46, 125, 71, 0.14)" className="bg-card border-border rounded-3xl border py-7 shadow-xs">
      <CardHeader className="px-7">
        <CardTitle className="font-heading flex items-center gap-2.5 text-2xl font-extrabold sm:text-3xl">
          <BookOpen className="text-brand size-7 shrink-0" aria-hidden="true" />
          Cerita yang Ditaklukkan
        </CardTitle>
        <CardDescription className="text-base">
          Buku dan bacaan yang sudah dibaca bersama di kelas ini.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-7 pt-4">
        {cerita.length === 0 ? (
          <p className="text-muted-foreground text-base">
            Belum ada cerita yang selesai dibaca. Yuk mulai cerita pertama!
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {cerita.map((c) => (
              <li key={c.id}>
                <TiltedCard maxTilt={6} scaleOnHover={1.03}>
                  <div className="bg-secondary/65 border-border/60 flex items-center gap-3 rounded-2xl border p-2.5">
                    <SampulCerita id={c.id} judul={c.judul} jenjang={c.jenjang} ukuran="kecil" className="w-20 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="font-heading text-ink truncate text-sm font-bold">{c.judul}</p>
                      <p className="text-muted-foreground mt-0.5 text-xs">
                        Kelas {c.jenjang} · dibaca {c.kaliDibaca}×
                      </p>
                    </div>
                  </div>
                </TiltedCard>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </SpotlightCard>
  );
}
