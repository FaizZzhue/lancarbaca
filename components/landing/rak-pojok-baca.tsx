"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { SampulBuku } from "@/components/pojok-baca/sampul-buku";
import { Magnet } from "@/components/reactbits/magnet";
import { SplitText } from "@/components/reactbits/split-text";
import { TiltedCard } from "@/components/reactbits/tilted-card";
import { Button } from "@/components/ui/button";
import { labelJenjang } from "@/lib/buku";

export interface BukuBeranda {
  id: string;
  judul: string;
  penulis: string | null;
  jenjang_min: number;
  jenjang_maks: number;
  lisensi: string | null;
  sampul_url: string | null;
}

/** Rak Pojok Baca interaktif di beranda: setiap buku memakai efek 3D TiltedCard. */
export function RakPojokBaca({ buku }: { buku: readonly BukuBeranda[] }) {
  return (
    <section
      id="pojok-baca"
      aria-labelledby="judul-pojok-baca"
      className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 pt-6 pb-8"
    >
      <div className="bg-brand-soft/60 border-border space-y-8 rounded-3xl border p-6 sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl space-y-2">
            <h2
              id="judul-pojok-baca"
              className="font-heading text-ink text-3xl font-bold tracking-[-0.025em] text-balance sm:text-4xl"
            >
              <SplitText text="Rak cerita gratis untuk latihan di rumah." />
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base">
              Arahkan kursor ke sampul buku untuk melihat efek 3D. Langsung baca tanpa perlu akun.
            </p>
          </div>
          <Magnet>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="bg-card h-11 rounded-full px-6 text-sm font-bold shadow-xs"
            >
              <Link href="/pojok-baca">
                Lihat semua buku <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </Magnet>
        </div>

        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {buku.map((b) => (
            <li key={b.id}>
              <TiltedCard maxTilt={10} scaleOnHover={1.04}>
                <Link
                  href="/pojok-baca"
                  className="bg-card border-border focus-visible:ring-ring flex h-full flex-col gap-3 rounded-2xl border p-3 shadow-sm outline-none focus-visible:ring-2 sm:p-4"
                >
                  <SampulBuku judul={b.judul} url={b.sampul_url} />
                  <div>
                    <h3 className="font-heading text-ink font-bold">{b.judul}</h3>
                    {b.penulis && <p className="text-muted-foreground text-xs">{b.penulis}</p>}
                    <p className="text-muted-foreground mt-1 text-xs">
                      {labelJenjang(b.jenjang_min, b.jenjang_maks)}
                      {b.lisensi && ` · ${b.lisensi}`}
                    </p>
                  </div>
                </Link>
              </TiltedCard>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
