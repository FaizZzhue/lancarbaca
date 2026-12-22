import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { KartuBintangKelas, KartuPalingBerkembang } from "@/components/gamifikasi/kartu-kelas";
import { MaskotBuku } from "@/components/gamifikasi/maskot-buku";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { bintangKelas, namaBulan, palingBerkembang } from "@/lib/gamifikasi";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Papan kelas" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Papan kelas untuk proyektor (F10). RLS memastikan hanya guru pemilik kelas yang membukanya. */
export default async function PapanKelasPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const supabase = await createClient();
  if (!supabase) notFound();

  const [{ data: kelas }, { data: siswa }, { data: sesi }] = await Promise.all([
    supabase
      .from("kelas")
      .select("id, nama_kelas, target_bintang, is_demo")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("siswa").select("id, nama_panggilan").eq("kelas_id", id),
    supabase
      .from("sesi_asesmen")
      .select("id, siswa_id, tanggal, kcpm, akurasi, siswa!inner(kelas_id)")
      .eq("siswa.kelas_id", id),
  ]);
  if (!kelas) notFound();

  return (
    <main className="bg-perayaan min-h-dvh px-4 py-6 sm:px-10 sm:py-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-wrap items-center gap-4">
          <MaskotBuku className="w-20 sm:w-28" />
          <h1 className="font-heading flex flex-wrap items-center gap-3 text-4xl font-extrabold sm:text-6xl">
            Kelas {kelas.nama_kelas}
            {kelas.is_demo && <Badge variant="secondary">Data contoh</Badge>}
          </h1>
          <Button asChild variant="ghost" className="ml-auto h-11">
            <Link href={`/dasbor?kelas=${kelas.id}`}>
              <ArrowLeft /> Dasbor
            </Link>
          </Button>
        </div>
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <KartuBintangKelas
            besar
            bulan={namaBulan()}
            bintang={bintangKelas(sesi ?? [], siswa?.length ?? 0, kelas.target_bintang)}
          />
          <KartuPalingBerkembang besar siswa={palingBerkembang(siswa ?? [], sesi ?? [])} />
        </div>
      </div>
    </main>
  );
}
