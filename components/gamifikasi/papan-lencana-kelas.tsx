"use client";

import { Award, RotateCw } from "lucide-react";
import { Lencana } from "@/components/gamifikasi/lencana";
import { FlipCard } from "@/components/reactbits/flip-card";
import { SpotlightCard } from "@/components/reactbits/spotlight-card";
import { CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LENCANA } from "@/constants/gamifikasi";
import type { LencanaKelasItem } from "@/types/asesmen";

interface PapanLencanaKelasProps {
  koleksi: readonly LencanaKelasItem[];
}

/** Koleksi lencana kelas interaktif dengan FlipCard 3D pada Papan Proyektor. */
export function PapanLencanaKelas({ koleksi }: PapanLencanaKelasProps) {
  return (
    <SpotlightCard spotlightColor="rgba(234, 179, 8, 0.14)" className="bg-card border-border rounded-3xl border py-7 shadow-xs">
      <CardHeader className="px-7">
        <CardTitle className="font-heading flex items-center gap-2.5 text-2xl font-extrabold sm:text-3xl">
          <Award className="text-warm size-7 shrink-0" aria-hidden="true" />
          Koleksi Lencana Kelas
        </CardTitle>
        <CardDescription className="text-base">
          Klik kartu lencana untuk membalik dan melihat cara meraihnya bersama!
        </CardDescription>
      </CardHeader>
      <CardContent className="px-7 pt-4">
        {koleksi.length === 0 ? (
          <p className="text-muted-foreground text-base">
            Lencana pertama akan muncul setelah siswa menyelesaikan sesi membaca.
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {koleksi.map(({ kode, jumlahPeraih }) => {
              const info = LENCANA[kode];
              return (
                <li key={kode} className="min-h-24">
                  <FlipCard
                    ariaLabel={`Lencana ${info.nama}, diraih ${jumlahPeraih} kali — klik untuk membalik`}
                    front={
                      <div className="bg-secondary/65 border-border/60 hover:border-bintang-tepi/50 flex h-full items-center justify-between gap-3 rounded-2xl border p-3.5 transition-colors">
                        <Lencana kode={kode} />
                        <div className="flex shrink-0 flex-col items-end gap-1">
                          <span className="bg-perayaan text-ink border-bintang-tepi/40 rounded-full border px-2.5 py-0.5 text-xs font-bold tabular-nums">
                            ×{jumlahPeraih}
                          </span>
                          <RotateCw className="text-muted-foreground size-3.5" aria-hidden="true" />
                        </div>
                      </div>
                    }
                    back={
                      <div className="bg-perayaan border-bintang-tepi/45 flex h-full flex-col justify-center gap-1 rounded-2xl border p-4">
                        <p className="font-heading text-ink text-sm font-bold">{info.nama}</p>
                        <p className="text-ink/80 text-xs leading-relaxed">
                          Misi: {info.syarat}. Sudah diraih <strong>{jumlahPeraih} teman</strong> di kelas ini!
                        </p>
                      </div>
                    }
                  />
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </SpotlightCard>
  );
}
