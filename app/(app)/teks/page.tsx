import { BookOpen, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SampulCerita } from "@/components/teks/sampul-cerita";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { JENJANG } from "@/constants/kelas";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Bank Teks" };

type Sumber = "semua" | "bawaan" | "milik";
const SUMBER: { nilai: Sumber; label: string }[] = [
  { nilai: "semua", label: "Semua" },
  { nilai: "bawaan", label: "Bawaan" },
  { nilai: "milik", label: "Milik saya" },
];

const cuplikan = (isi: string) => {
  const kata = isi.split(/\s+/);
  return kata.length > 20 ? `${kata.slice(0, 20).join(" ")}…` : isi;
};

export default async function BankTeksPage({
  searchParams,
}: {
  searchParams: Promise<{ jenjang?: string; sumber?: string }>;
}) {
  const sp = await searchParams;
  const jenjang = JENJANG.find((j) => String(j) === sp.jenjang) ?? null;
  const sumber: Sumber = sp.sumber === "bawaan" || sp.sumber === "milik" ? sp.sumber : "semua";

  const supabase = await createClient();
  let teks: {
    id: string;
    judul: string;
    jenjang: number;
    isi: string;
    jumlah_kata: number;
    dibuat_oleh: string | null;
  }[] = [];
  if (supabase) {
    let q = supabase
      .from("teks_bacaan")
      .select("id, judul, jenjang, isi, jumlah_kata, dibuat_oleh")
      .order("jenjang")
      .order("judul");
    if (jenjang) q = q.eq("jenjang", jenjang);
    if (sumber === "bawaan") q = q.is("dibuat_oleh", null);
    if (sumber === "milik") q = q.not("dibuat_oleh", "is", null);
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    teks = data ?? [];
  }

  const tautan = (ubah: { jenjang?: number | null; sumber?: Sumber }) => {
    const p = new URLSearchParams();
    const j = "jenjang" in ubah ? ubah.jenjang : jenjang;
    const s = ubah.sumber ?? sumber;
    if (j) p.set("jenjang", String(j));
    if (s !== "semua") p.set("sumber", s);
    const q = p.toString();
    return q ? `/teks?${q}` : "/teks";
  };

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold sm:text-3xl">Bank Teks</h1>
          <p className="text-muted-foreground mt-1">
            Cerita bergambar untuk asesmen. Pakai teks bawaan atau tulis teks sendiri.
          </p>
        </div>
        <Button asChild className="h-11 rounded-full px-5">
          <Link href="/teks/baru">
            <Plus className="size-4" aria-hidden="true" /> Tulis teks sendiri
          </Link>
        </Button>
      </div>

      <div className="space-y-3">
        <nav aria-label="Saring menurut jenjang" className="flex flex-wrap gap-2">
          <Chip href={tautan({ jenjang: null })} aktif={!jenjang}>
            Semua kelas
          </Chip>
          {JENJANG.map((j) => (
            <Chip key={j} href={tautan({ jenjang: j })} aktif={jenjang === j}>
              Kelas {j}
            </Chip>
          ))}
        </nav>
        <nav aria-label="Saring menurut sumber" className="flex flex-wrap gap-2">
          {SUMBER.map((s) => (
            <Chip key={s.nilai} href={tautan({ sumber: s.nilai })} aktif={sumber === s.nilai} kecil>
              {s.label}
            </Chip>
          ))}
        </nav>
      </div>

      {teks.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <div className="bg-brand-soft text-brand flex size-14 items-center justify-center rounded-full">
              <BookOpen className="size-7" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="font-heading text-lg font-semibold">
                {sumber === "milik"
                  ? "Anda belum menulis teks"
                  : "Tidak ada teks untuk saringan ini"}
              </h2>
              <p className="text-muted-foreground max-w-sm text-sm">
                {sumber === "milik"
                  ? "Tulis teks sendiri yang sesuai dengan materi di kelas Anda."
                  : "Coba pilih jenjang lain, atau tulis teks sendiri."}
              </p>
            </div>
            <Button asChild className="rounded-full">
              <Link href="/teks/baru">
                <Plus className="size-4" aria-hidden="true" /> Tulis teks sendiri
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teks.map((t) => (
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
    </main>
  );
}

function Chip({
  href,
  aktif,
  kecil,
  children,
}: {
  href: string;
  aktif: boolean;
  kecil?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={aktif ? "page" : undefined}
      scroll={false}
      className={cn(
        "focus-visible:ring-ring inline-flex items-center rounded-full border font-medium transition-colors outline-none focus-visible:ring-2",
        kecil ? "h-8 px-3 text-xs" : "h-9 px-4 text-sm",
        aktif
          ? "bg-brand border-brand text-white"
          : "bg-card text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </Link>
  );
}
