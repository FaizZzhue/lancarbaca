import { ArrowLeft, Mic, Pencil } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DialogKelas } from "@/components/kelas/form-kelas";
import { HapusKelas } from "@/components/kelas/hapus-kelas";
import { AksiSiswa, FormTambahSiswa } from "@/components/kelas/kelola-siswa";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  if (!supabase || !UUID.test(id)) return { title: "Kelas" };
  const { data } = await supabase.from("kelas").select("nama_kelas").eq("id", id).maybeSingle();
  return { title: data ? `Kelas ${data.nama_kelas}` : "Kelas" };
}

export default async function KelasPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const supabase = await createClient();
  if (!supabase) notFound();

  const { data: kelas } = await supabase
    .from("kelas")
    .select(
      `id, nama_kelas, jenjang, target_kcpm, target_bintang, layar_perayaan, is_demo,
       siswa(id, nama_panggilan, nomor_absen)`,
    )
    .eq("id", id)
    .order("nomor_absen", { referencedTable: "siswa", nullsFirst: false })
    .maybeSingle();
  if (!kelas) notFound();
  const siswa = kelas.siswa;

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8">
      <Link
        href="/kelas"
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Semua kelas
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading flex flex-wrap items-center gap-2 text-2xl font-bold sm:text-3xl">
            Kelas {kelas.nama_kelas}
            {kelas.is_demo && <Badge variant="secondary">Data contoh</Badge>}
          </h1>
          <p className="text-muted-foreground mt-1">
            Jenjang {kelas.jenjang} · {siswa.length} siswa ·{" "}
            {kelas.target_kcpm ? `target ${kelas.target_kcpm} KCPM` : "tanpa target KCPM"}
          </p>
        </div>
        <div className="flex gap-2">
          <DialogKelas
            kelas={kelas}
            pemicu={
              <Button variant="outline" className="h-10">
                <Pencil /> Ubah
              </Button>
            }
          />
          <HapusKelas id={kelas.id} nama={kelas.nama_kelas} jumlahSiswa={siswa.length} />
        </div>
      </div>

      {siswa.length > 0 && (
        <Button asChild size="lg" className="h-12 w-full text-base sm:w-auto">
          <Link href={`/sesi/baru?kelas=${kelas.id}`}>
            <Mic /> Mulai asesmen kelas ini
          </Link>
        </Button>
      )}

      {siswa.length > 0 && (
        <Card className="gap-0 py-0">
          <ul className="divide-y">
            {siswa.map((s) => (
              <li key={s.id} className="flex items-center gap-3 px-4 py-2">
                <span className="bg-secondary text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums">
                  {s.nomor_absen ?? "–"}
                </span>
                <Link
                  href={`/siswa/${s.id}`}
                  className="font-reading min-w-0 flex-1 truncate text-base font-medium hover:underline"
                >
                  {s.nama_panggilan}
                </Link>
                <AksiSiswa siswa={s} kelasId={kelas.id} />
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card className={siswa.length === 0 ? "border-brand/40" : undefined}>
        <CardHeader>
          <CardTitle>{siswa.length === 0 ? "Tambahkan siswa" : "Tambah siswa lagi"}</CardTitle>
          <CardDescription>
            {siswa.length === 0
              ? "Kelas ini belum punya siswa. Tulis nama panggilan siswa di bawah, lalu mulai asesmen."
              : "Cukup nama panggilan. Jangan tulis nama lengkap atau data pribadi lain."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FormTambahSiswa kelasId={kelas.id} kosong={siswa.length === 0} />
        </CardContent>
      </Card>
    </main>
  );
}
