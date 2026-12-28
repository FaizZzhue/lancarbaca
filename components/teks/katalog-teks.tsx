"use client";

import { BookOpen, Plus } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { SampulCerita } from "@/components/teks/sampul-cerita";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { JENJANG } from "@/constants/kelas";
import { cn } from "@/lib/utils";
import type { TeksRingkas } from "@/types/domain";

const cuplikan = (isi: string) => {
  const kata = isi.split(/\s+/);
  return kata.length > 20 ? `${kata.slice(0, 20).join(" ")}…` : isi;
};

interface KatalogTeksProps {
  semuaTeks: readonly TeksRingkas[];
}

/** Katalog Bank Teks dengan penyaringan jenjang instan di klien tanpa memuat ulang server. */
export function KatalogTeks({ semuaTeks }: KatalogTeksProps) {
  const [jenjang, setJenjang] = useState<number | null>(null);

  const tersaring = useMemo(
    () => (jenjang === null ? semuaTeks : semuaTeks.filter((t) => t.jenjang === jenjang)),
    [semuaTeks, jenjang],
  );

  return (
    <div className="space-y-6">
      <div role="group" aria-label="Saring menurut jenjang" className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setJenjang(null)}
          aria-pressed={jenjang === null}
          className={cn(
            "focus-visible:ring-ring inline-flex h-9 cursor-pointer items-center rounded-full border px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-2",
            jenjang === null ? "bg-brand border-brand text-white" : "bg-card text-muted-foreground hover:text-foreground",
          )}
        >
          Semua kelas
        </button>
        {JENJANG.map((j) => (
          <button
            key={j}
            type="button"
            onClick={() => setJenjang(j)}
            aria-pressed={jenjang === j}
            className={cn(
              "focus-visible:ring-ring inline-flex h-9 cursor-pointer items-center rounded-full border px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-2",
              jenjang === j ? "bg-brand border-brand text-white" : "bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            Kelas {j}
          </button>
        ))}
      </div>

      {tersaring.length === 0 ? (
        <Card className="rounded-3xl border-dashed">
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <div className="bg-brand-soft text-brand flex size-14 items-center justify-center rounded-full">
              <BookOpen className="size-7" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="font-heading text-lg font-semibold">Tidak ada cerita untuk kelas ini</h2>
              <p className="text-muted-foreground max-w-sm text-sm">
                Coba pilih jenjang lain, atau tambahkan cerita baru.
              </p>
            </div>
            <Button asChild className="rounded-full">
              <Link href="/teks/baru">
                <Plus className="size-4" aria-hidden="true" /> Tambah cerita
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tersaring.map((t) => (
            <li key={t.id}>
              <Link
                href={`/teks/${t.id}`}
                className="bg-card hover:border-brand/50 focus-visible:ring-ring flex h-full flex-col gap-3 rounded-2xl border p-3.5 transition-colors outline-none focus-visible:ring-2"
              >
                <SampulCerita id={t.id} judul={t.judul} jenjang={t.jenjang} ukuran="kecil" />
                <div className="flex flex-1 flex-col gap-2 px-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="outline">Kelas {t.jenjang}</Badge>
                    <span className="text-muted-foreground ml-auto text-xs tabular-nums">
                      {t.jumlah_kata} kata
                    </span>
                  </div>
                  <p className="font-heading text-ink font-bold">
                    {t.dibuat_oleh === null ? t.judul.replace(/^Latihan:\s*/i, "") : t.judul}
                  </p>
                  <p className="text-muted-foreground font-reading line-clamp-2 text-sm">
                    {cuplikan(t.isi)}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
