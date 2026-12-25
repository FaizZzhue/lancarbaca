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

type SumberTeks = "semua" | "bawaan" | "milik";

const SUMBER_TEKS: readonly { nilai: SumberTeks; label: string }[] = [
  { nilai: "semua", label: "Semua" },
  { nilai: "bawaan", label: "Bawaan" },
  { nilai: "milik", label: "Milik saya" },
] as const;

const cuplikan = (isi: string) => {
  const kata = isi.split(/\s+/);
  return kata.length > 20 ? `${kata.slice(0, 20).join(" ")}…` : isi;
};

interface KatalogTeksProps {
  semuaTeks: readonly TeksRingkas[];
}

/** Katalog Bank Teks dengan penyaringan instan di klien tanpa memuat ulang server. */
export function KatalogTeks({ semuaTeks }: KatalogTeksProps) {
  const [jenjang, setJenjang] = useState<number | null>(null);
  const [sumber, setSumber] = useState<SumberTeks>("semua");

  const tersaring = useMemo(
    () =>
      semuaTeks.filter((t) => {
        if (jenjang !== null && t.jenjang !== jenjang) return false;
        if (sumber === "bawaan" && t.dibuat_oleh !== null) return false;
        if (sumber === "milik" && t.dibuat_oleh === null) return false;
        return true;
      }),
    [semuaTeks, jenjang, sumber],
  );

  return (
    <div className="space-y-6">
      <div className="space-y-3">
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

        <div role="group" aria-label="Saring menurut sumber" className="flex flex-wrap gap-2">
          {SUMBER_TEKS.map((s) => (
            <button
              key={s.nilai}
              type="button"
              onClick={() => setSumber(s.nilai)}
              aria-pressed={sumber === s.nilai}
              className={cn(
                "focus-visible:ring-ring inline-flex h-8 cursor-pointer items-center rounded-full border px-3 text-xs font-medium transition-colors outline-none focus-visible:ring-2",
                sumber === s.nilai ? "bg-brand border-brand text-white" : "bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {tersaring.length === 0 ? (
        <Card className="rounded-3xl border-dashed">
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <div className="bg-brand-soft text-brand flex size-14 items-center justify-center rounded-full">
              <BookOpen className="size-7" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="font-heading text-lg font-semibold">
                {sumber === "milik" ? "Anda belum menambahkan cerita" : "Tidak ada cerita untuk saringan ini"}
              </h2>
              <p className="text-muted-foreground max-w-sm text-sm">
                {sumber === "milik"
                  ? "Tambahkan cerita sendiri yang sesuai dengan materi di kelas Anda."
                  : "Coba pilih jenjang lain, atau tambahkan cerita baru."}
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
                    <Badge variant={t.dibuat_oleh ? "default" : "secondary"}>
                      {t.dibuat_oleh ? "Milik saya" : "Bawaan"}
                    </Badge>
                    <span className="text-muted-foreground ml-auto text-xs tabular-nums">
                      {t.jumlah_kata} kata
                    </span>
                  </div>
                  <p className="font-heading text-ink font-bold">{t.judul}</p>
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
