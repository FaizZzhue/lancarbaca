import { ExternalLink, Library, Search, Settings2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SampulBuku } from "@/components/pojok-baca/sampul-buku";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { labelJenjang, saringBuku, tautanLisensi, SUMBER_BUKU } from "@/lib/buku";
import { JENJANG } from "@/lib/kelas";
import { adminBuku, ambilBuku } from "@/lib/koleksi-buku";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Pojok Baca" };

export default async function PojokBacaPage({
  searchParams,
}: {
  searchParams: Promise<{ jenjang?: string; cari?: string | string[] }>;
}) {
  const sp = await searchParams;
  const jenjang = JENJANG.find((j) => String(j) === sp.jenjang) ?? null;
  const cari = (typeof sp.cari === "string" ? sp.cari : "").trim().slice(0, 100);
  const [semua, admin] = await Promise.all([ambilBuku(), adminBuku()]);
  const buku = saringBuku(semua, { jenjang, cari });

  const tautan = (j: number | null) => {
    const p = new URLSearchParams();
    if (j) p.set("jenjang", String(j));
    if (cari) p.set("cari", cari);
    const q = p.toString();
    return q ? `/pojok-baca?${q}` : "/pojok-baca";
  };

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold sm:text-3xl">Pojok Baca</h1>
          <p className="text-muted-foreground mt-1 max-w-2xl">
            Buku cerita gratis untuk latihan membaca di luar asesmen. Bukunya dibuka di situs
            sumber.
          </p>
        </div>
        {admin && (
          <Button asChild variant="outline" className="h-11">
            <Link href="/pojok-baca/kelola">
              <Settings2 /> Kelola buku
            </Link>
          </Button>
        )}
      </div>

      <div className="space-y-3">
        <form action="/pojok-baca" role="search" className="flex max-w-md gap-2">
          {jenjang && <input type="hidden" name="jenjang" value={jenjang} />}
          <Input
            key={cari}
            type="search"
            name="cari"
            defaultValue={cari}
            maxLength={100}
            aria-label="Cari judul atau penulis"
            placeholder="Cari judul atau penulis"
            className="h-11 text-base sm:text-sm"
          />
          <Button type="submit" variant="outline" className="h-11">
            <Search /> Cari
          </Button>
        </form>
        <nav aria-label="Saring menurut jenjang" className="flex flex-wrap gap-2">
          {[null, ...JENJANG].map((j) => (
            <Link
              key={j ?? "semua"}
              href={tautan(j)}
              aria-current={jenjang === j ? "page" : undefined}
              scroll={false}
              className={cn(
                "inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors",
                jenjang === j
                  ? "bg-ink border-ink text-white"
                  : "bg-background text-muted-foreground hover:text-foreground",
              )}
            >
              {j ? `Kelas ${j}` : "Semua kelas"}
            </Link>
          ))}
        </nav>
      </div>

      {buku.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <div className="bg-accent text-brand flex size-14 items-center justify-center rounded-full">
              <Library className="size-7" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="font-heading text-lg font-semibold">
                {semua.length === 0 ? "Belum ada buku" : "Buku tidak ditemukan"}
              </h2>
              <p className="text-muted-foreground max-w-sm text-sm">
                {semua.length === 0
                  ? "Koleksi buku diisi oleh admin LancarBaca."
                  : "Coba kata lain atau pilih jenjang yang berbeda."}
              </p>
            </div>
            {semua.length > 0 && (
              <Button asChild variant="outline">
                <Link href="/pojok-baca">Tampilkan semua buku</Link>
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {buku.map((b) => (
            <li key={b.id} className="bg-card flex flex-col gap-3 rounded-xl border p-4">
              <SampulBuku judul={b.judul} url={b.sampul_url} />
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="outline">{labelJenjang(b.jenjang_min, b.jenjang_maks)}</Badge>
                <Badge variant="secondary">{b.bahasa}</Badge>
              </div>
              <div className="flex-1 space-y-1">
                <h2 className="font-heading text-lg leading-snug font-semibold">{b.judul}</h2>
                {b.penulis && <p className="text-muted-foreground text-sm">{b.penulis}</p>}
                {b.deskripsi_singkat && <p className="pt-1 text-sm">{b.deskripsi_singkat}</p>}
              </div>
              {b.lisensi && (
                <p className="text-muted-foreground text-xs">
                  Lisensi: <Lisensi teks={b.lisensi} />
                </p>
              )}
              <Button asChild className="h-11 w-full">
                <a href={b.tautan_baca} target="_blank" rel="noopener noreferrer">
                  Baca di {SUMBER_BUKU[b.sumber].label}
                  <ExternalLink aria-hidden="true" />
                  <span className="sr-only">: {b.judul} (tab baru)</span>
                </a>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

function Lisensi({ teks }: { teks: string }) {
  const url = tautanLisensi(teks);
  if (!url) return teks;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="underline">
      {teks}
    </a>
  );
}
