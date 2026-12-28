import { ArrowLeft, Mic, Monitor, Pencil } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DaftarSiswaKelas } from "@/components/kelas/daftar-siswa-kelas";
import { DialogKelas } from "@/components/kelas/form-kelas";
import { FormTambahSiswa } from "@/components/kelas/form-tambah-siswa";
import { HapusKelas } from "@/components/kelas/hapus-kelas";
import { BlurText } from "@/components/reactbits/blur-text";
import { ClickSpark } from "@/components/reactbits/click-spark";
import { CountUp } from "@/components/reactbits/count-up";
import { Magnet } from "@/components/reactbits/magnet";
import { SpotlightCard } from "@/components/reactbits/spotlight-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { aksenJenjang, petakanSesiTerbaru } from "@/lib/kelas-ui";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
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
  const siswaIds = siswa.map((s) => s.id);
  const { data: sesiData } = siswaIds.length > 0
    ? await supabase
        .from("sesi_asesmen")
        .select("siswa_id, kcpm, akurasi")
        .in("siswa_id", siswaIds)
        .order("waktu_selesai", { ascending: false })
    : { data: [] };

  const sesiPerSiswa = petakanSesiTerbaru((sesiData ?? []) as { siswa_id: string; kcpm: number; akurasi: number }[]);
  const sudahDinilai = Object.keys(sesiPerSiswa).length;
  const aksen = aksenJenjang(kelas.jenjang);

  return (
    <ClickSpark>
      <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:py-8">
        <Link href="/kelas" className="text-muted-foreground hover:text-ink inline-flex items-center gap-1.5 text-sm font-medium">
          <ArrowLeft className="size-4" aria-hidden="true" /> Kembali ke semua kelas
        </Link>

        <SpotlightCard spotlightColor={aksen.sorot} className="bg-card border-border rounded-3xl border shadow-xs">
          <div className={cn("h-2 w-full", aksen.strip)} aria-hidden="true" />
          <div className="relative space-y-5 p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className={cn("font-heading flex size-14 shrink-0 items-center justify-center rounded-2xl text-2xl font-extrabold", aksen.lencana)}>
                  {kelas.jenjang}
                </div>
                <div>
                  <h1 className="font-heading flex flex-wrap items-center gap-2 text-2xl font-extrabold tracking-[-0.025em] sm:text-3xl">
                    <BlurText text={`Kelas ${kelas.nama_kelas}`} />
                    {kelas.is_demo && <Badge variant="secondary" className="rounded-full">Data contoh</Badge>}
                  </h1>
                  <p className="text-muted-foreground mt-0.5 text-sm">
                    Jenjang SD Kelas {kelas.jenjang} · {kelas.layar_perayaan ? "Layar perayaan aktif" : "Layar perayaan nonaktif"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {siswa.length > 0 && (
                  <Magnet strength={0.18}>
                    <Button asChild className="bg-warm hover:bg-warm/90 h-10 rounded-full px-5 font-bold text-white shadow-sm">
                      <Link href={`/asesmen?kelas=${kelas.id}`}>
                        <Mic className="size-4" aria-hidden="true" /> Mulai Asesmen
                      </Link>
                    </Button>
                  </Magnet>
                )}
                <Button asChild variant="outline" className="h-10 rounded-full px-4 font-semibold">
                  <Link href={`/kelas/${kelas.id}/papan`}>
                    <Monitor className="size-4" aria-hidden="true" /> Papan Kelas
                  </Link>
                </Button>
                <DialogKelas
                  kelas={kelas}
                  pemicu={
                    <Button variant="outline" className="h-10 rounded-full px-4 font-semibold">
                      <Pencil className="size-4" aria-hidden="true" /> Ubah
                    </Button>
                  }
                />
                <HapusKelas id={kelas.id} nama={kelas.nama_kelas} jumlahSiswa={siswa.length} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="bg-secondary/70 rounded-2xl px-4 py-3">
                <p className="text-muted-foreground text-xs font-medium">Total Siswa</p>
                <p className="font-heading text-ink mt-0.5 text-xl font-extrabold tabular-nums">
                  <CountUp to={siswa.length} duration={0.8} />
                </p>
              </div>
              <div className="bg-secondary/70 rounded-2xl px-4 py-3">
                <p className="text-muted-foreground text-xs font-medium">Sudah Dinilai</p>
                <p className="font-heading text-ink mt-0.5 text-xl font-extrabold tabular-nums">
                  <CountUp to={sudahDinilai} duration={0.8} />/{siswa.length}
                </p>
              </div>
              <div className="bg-secondary/70 rounded-2xl px-4 py-3">
                <p className="text-muted-foreground text-xs font-medium">Target KCPM</p>
                <p className="font-heading text-ink mt-0.5 text-xl font-extrabold tabular-nums">
                  {kelas.target_kcpm ? <CountUp to={kelas.target_kcpm} duration={0.8} /> : "Bebas"}
                </p>
              </div>
              <div className="bg-secondary/70 rounded-2xl px-4 py-3">
                <p className="text-muted-foreground text-xs font-medium">Target Bintang</p>
                <p className="font-heading text-ink mt-0.5 text-xl font-extrabold tabular-nums">
                  <CountUp to={kelas.target_bintang ?? siswa.length * 3} duration={0.9} />
                </p>
              </div>
            </div>
          </div>
        </SpotlightCard>

        <div className="grid items-start gap-6 lg:grid-cols-[1.55fr_1fr]">
          <DaftarSiswaKelas
            kelasId={kelas.id}
            targetKcpm={kelas.target_kcpm}
            siswa={siswa}
            sesiPerSiswa={sesiPerSiswa}
          />

          <Card className={cn("rounded-3xl lg:sticky lg:top-6", siswa.length === 0 && "border-brand/40")}>
            <CardHeader>
              <CardTitle className="font-heading text-lg font-bold">
                {siswa.length === 0 ? "Tambahkan siswa pertama" : "Tambah siswa lagi"}
              </CardTitle>
              <CardDescription>
                {siswa.length === 0
                  ? "Tulis nama panggilan siswa di bawah, lalu mulai asesmen membaca."
                  : "Cukup nama panggilan. Jangan tulis nama lengkap atau data pribadi lain."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FormTambahSiswa kelasId={kelas.id} kosong={siswa.length === 0} />
            </CardContent>
          </Card>
        </div>
      </main>
    </ClickSpark>
  );
}
