import { ArrowLeft, Mic, Pencil } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReadingText } from "@/components/sesi/reading-text";
import { HapusTeks } from "@/components/teks/hapus-teks";
import { SampulCerita } from "@/components/teks/sampul-cerita";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { tokenizeReference } from "@/lib/scoring";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function ambilTeks(id: string) {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("teks_bacaan")
    .select("id, judul, jenjang, isi, jumlah_kata, dibuat_oleh, sesi_asesmen(count)")
    .eq("id", id)
    .maybeSingle();
  return data;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const teks = await ambilTeks((await params).id);
  return { title: teks?.judul ?? "Teks" };
}

export default async function TeksPage({ params }: { params: Promise<{ id: string }> }) {
  const teks = await ambilTeks((await params).id);
  if (!teks) notFound();
  const milik = teks.dibuat_oleh !== null;
  const dipakai = (teks.sesi_asesmen as unknown as { count: number }[])[0]?.count ?? 0;

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8">
      <Link
        href="/teks"
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Bank teks
      </Link>

      <SampulCerita
        id={teks.id}
        judul={teks.judul}
        jenjang={teks.jenjang}
        ukuran="spanduk"
        prioritas
      />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="outline">Kelas {teks.jenjang}</Badge>
            <Badge variant={milik ? "default" : "secondary"}>
              {milik ? "Milik saya" : "Bawaan"}
            </Badge>
            <span className="text-muted-foreground text-sm tabular-nums">
              {teks.jumlah_kata} kata
            </span>
          </div>
          <h1 className="font-heading text-2xl font-bold sm:text-3xl">{teks.judul}</h1>
        </div>
        {milik && (
          <div className="flex gap-2">
            <Button asChild variant="outline" className="h-10 rounded-full">
              <Link href={`/teks/${teks.id}/ubah`}>
                <Pencil className="size-4" aria-hidden="true" /> Ubah
              </Link>
            </Button>
            <HapusTeks id={teks.id} judul={teks.judul} dipakai={dipakai} />
          </div>
        )}
      </div>

      <Button asChild size="lg" className="h-12 w-full rounded-full px-6 text-base sm:w-auto">
        <Link href={`/sesi/baru?teks=${teks.id}`}>
          <Mic className="size-4" aria-hidden="true" /> Pakai untuk asesmen
        </Link>
      </Button>

      <Card className="rounded-3xl">
        <CardContent className="p-6 sm:p-8">
          <ReadingText words={tokenizeReference(teks.isi)} ukuran="sedang" />
        </CardContent>
      </Card>
    </main>
  );
}
