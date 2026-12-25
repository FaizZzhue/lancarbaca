import { ArrowRight, Mic, Monitor, Target, Users } from "lucide-react";
import Link from "next/link";
import { CountUp } from "@/components/reactbits/count-up";
import { Magnet } from "@/components/reactbits/magnet";
import { SpotlightCard } from "@/components/reactbits/spotlight-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { aksenJenjang } from "@/lib/kelas-ui";
import { cn } from "@/lib/utils";

export interface DataKartuKelas {
  id: string;
  nama_kelas: string;
  jenjang: number;
  target_kcpm: number | null;
  is_demo: boolean;
  jumlahSiswa: number;
  sudahDinilai: number;
}

interface KartuKelasRingkasProps {
  kelas: DataKartuKelas;
}

/** Kartu kelas kaya informasi dengan SpotlightCard, CountUp, dan tombol Magnet React Bits. */
export function KartuKelasRingkas({ kelas }: KartuKelasRingkasProps) {
  const aksen = aksenJenjang(kelas.jenjang);
  const persen = kelas.jumlahSiswa > 0 ? Math.round((kelas.sudahDinilai / kelas.jumlahSiswa) * 100) : 0;

  return (
    <SpotlightCard
      spotlightColor={aksen.sorot}
      className="bg-card border-border hover:border-brand/40 flex flex-col rounded-3xl border shadow-xs transition-colors"
    >
      <div className={cn("h-1.5 w-full", aksen.strip)} aria-hidden="true" />
      <div className="relative flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className={cn("font-heading flex size-12 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold", aksen.lencana)}>
              {kelas.jenjang}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <Link href={`/kelas/${kelas.id}`} className="font-heading text-ink truncate text-lg font-bold hover:underline">
                  Kelas {kelas.nama_kelas}
                </Link>
                {kelas.is_demo && <Badge variant="secondary" className="rounded-full text-[11px]">Contoh</Badge>}
              </div>
              <p className="text-muted-foreground text-xs font-medium">Jenjang SD Kelas {kelas.jenjang}</p>
            </div>
          </div>
          <Button asChild variant="ghost" size="icon" className="text-muted-foreground hover:text-ink size-9 shrink-0 rounded-full" title="Buka papan proyektor kelas">
            <Link href={`/kelas/${kelas.id}/papan`} aria-label={`Buka papan kelas ${kelas.nama_kelas}`}>
              <Monitor className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="bg-secondary/70 rounded-2xl px-3 py-2.5">
            <p className="text-muted-foreground flex items-center gap-1 text-xs">
              <Users className="size-3.5" aria-hidden="true" /> Siswa
            </p>
            <p className="font-heading text-ink mt-0.5 text-lg font-extrabold tabular-nums">
              <CountUp to={kelas.jumlahSiswa} duration={0.8} />
            </p>
          </div>
          <div className="bg-secondary/70 rounded-2xl px-3 py-2.5">
            <p className="text-muted-foreground flex items-center gap-1 text-xs">
              <Target className="size-3.5" aria-hidden="true" /> Target
            </p>
            <p className="font-heading text-ink mt-0.5 text-lg font-extrabold tabular-nums">
              {kelas.target_kcpm ? <CountUp to={kelas.target_kcpm} duration={0.8} suffix=" KCPM" /> : "Bebas"}
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground font-medium">Progres asesmen</span>
            <span className="text-ink font-semibold tabular-nums">
              {kelas.sudahDinilai}/{kelas.jumlahSiswa} siswa ({persen}%)
            </span>
          </div>
          <div
            role="progressbar"
            aria-label={`Progres asesmen kelas ${kelas.nama_kelas}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={persen}
            className="bg-secondary h-2 overflow-hidden rounded-full"
          >
            <div className={cn("h-full rounded-full transition-[width] duration-300", aksen.strip)} style={{ width: `${persen}%` }} />
          </div>
        </div>

        <div className="border-border mt-auto flex items-center gap-2 border-t pt-3.5">
          <Magnet strength={0.16} className="flex-1">
            <Button asChild size="sm" className="bg-brand hover:bg-brand/90 h-10 w-full rounded-full font-semibold text-white">
              <Link href={`/asesmen?kelas=${kelas.id}`}>
                <Mic className="size-3.5" aria-hidden="true" /> Asesmen
              </Link>
            </Button>
          </Magnet>
          <Button asChild size="sm" variant="outline" className="h-10 rounded-full px-4 font-semibold">
            <Link href={`/kelas/${kelas.id}`}>
              Kelola <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </SpotlightCard>
  );
}
