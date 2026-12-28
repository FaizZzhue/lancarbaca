import { ArrowLeft, ChevronRight, Mic } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BarisBintang } from "@/components/gamifikasi/baris-bintang";
import { IkonBintang } from "@/components/gamifikasi/bintang";
import { Lencana } from "@/components/gamifikasi/lencana";
import { BagikanOrtu } from "@/components/siswa/bagikan-ortu";
import { GrafikRiwayat } from "@/components/siswa/grafik-riwayat";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { bintangPerSesi, hitungLencana } from "@/lib/gamifikasi";
import { tautanAktif } from "@/lib/laporan-ortu";
import { ringkasRiwayat } from "@/lib/riwayat";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Riwayat siswa" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const fmtTanggal = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const fmtWaktu = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

/** Riwayat asesmen satu siswa (F8). RLS memastikan hanya guru pemilik kelas yang melihat. */
export default async function RiwayatSiswaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const supabase = await createClient();
  if (!supabase) notFound();

  const [{ data: siswa }, { data: tautan }] = await Promise.all([
    supabase
      .from("siswa")
      .select(
        `id, nama_panggilan, nomor_absen,
       kelas:kelas_id ( id, nama_kelas, jenjang, target_kcpm, is_demo ),
       sesi_asesmen ( id, tanggal, kcpm, akurasi, teks:teks_id ( judul ) )`,
      )
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("tautan_ortu")
      .select("kedaluwarsa_pada, dicabut_pada, terakhir_dibuka")
      .eq("siswa_id", id)
      .is("dicabut_pada", null)
      .maybeSingle(),
  ]);
  if (!siswa) notFound();

  const kelas = siswa.kelas as unknown as {
    id: string;
    nama_kelas: string;
    jenjang: number;
    target_kcpm: number | null;
    is_demo: boolean;
  };
  const r = ringkasRiwayat(
    (
      siswa.sesi_asesmen as unknown as {
        id: string;
        tanggal: string;
        kcpm: number;
        akurasi: number | string;
        teks: { judul: string } | null;
      }[]
    ).map((s) => ({ ...s, judulTeks: s.teks?.judul ?? null })),
  );
  const target = kelas.target_kcpm;
  const mulai = `/sesi/baru?kelas=${kelas.id}&siswa=${siswa.id}`;
  const bintang = bintangPerSesi(r.sesi);
  const totalBintang = [...bintang.values()].reduce((a, b) => a + b, 0);
  const persenTarget =
    target != null && r.terakhir != null ? Math.min(100, Math.round((r.terakhir / target) * 100)) : null;
  const lencana = hitungLencana(r.sesi, target);
  const terbaruDulu = [...r.sesi].reverse();

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">
      <Link
        href={`/dasbor?kelas=${kelas.id}`}
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Dasbor kelas {kelas.nama_kelas}
      </Link>

      <section className="bg-hero-banner rounded-3xl p-6 text-white shadow-sm sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-heading text-2xl font-extrabold sm:text-3xl">
                {siswa.nama_panggilan}
              </h1>
              {kelas.is_demo && (
                <Badge className="bg-bintang text-ink hover:bg-bintang">Data contoh</Badge>
              )}
            </div>
            <p className="text-sm text-white/85">
              Kelas {kelas.nama_kelas}
              {siswa.nomor_absen != null && ` · No. absen ${siswa.nomor_absen}`}
              {target != null && ` · target ${target} KCPM`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {totalBintang > 0 && (
              <span className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white/15 px-3.5 text-sm font-semibold tabular-nums">
                <IkonBintang className="size-4" /> {totalBintang} bintang
              </span>
            )}
            <BagikanOrtu
              siswaId={siswa.id}
              nama={siswa.nama_panggilan}
              adaSesi={r.sesi.length > 0}
              diBanner
              tautan={
                tautan && {
                  aktif: tautanAktif(tautan),
                  berlakuSampai: fmtTanggal.format(new Date(tautan.kedaluwarsa_pada)),
                  terakhirDibuka:
                    tautan.terakhir_dibuka && fmtWaktu.format(new Date(tautan.terakhir_dibuka)),
                }
              }
            />
            <Button
              asChild
              className="bg-warm hover:bg-warm/90 h-10 rounded-full px-5 font-semibold text-white"
            >
              <Link href={mulai}>
                <Mic className="size-4" aria-hidden="true" /> Asesmen {siswa.nama_panggilan}
              </Link>
            </Button>
          </div>
        </div>

        {persenTarget !== null && target !== null && (
          <div className="mt-5 max-w-md space-y-1.5">
            <div className="flex items-center justify-between text-xs font-medium text-white/90">
              <span>Progres menuju target ({target} KCPM)</span>
              <span className="tabular-nums">{persenTarget}%</span>
            </div>
            <div
              role="progressbar"
              aria-label="Progres menuju target KCPM"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={persenTarget}
              className="h-2.5 overflow-hidden rounded-full bg-white/20"
            >
              <div
                className="bg-bintang h-full rounded-full"
                style={{ width: `${persenTarget}%` }}
              />
            </div>
          </div>
        )}
      </section>

      {r.sesi.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="font-heading font-semibold">Belum ada asesmen</p>
            <p className="text-muted-foreground max-w-sm text-sm">
              Riwayat KCPM dan akurasi {siswa.nama_panggilan} akan tampil di sini setelah sesi
              pertama disimpan.
            </p>
            <Button asChild>
              <Link href={mulai}>Mulai asesmen</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3">
            <Angka
              judul="KCPM terakhir"
              nilai={r.terakhir!}
              catatan={
                target == null
                  ? undefined
                  : r.terakhir! >= target
                    ? "mencapai target"
                    : `${target - r.terakhir!} lagi menuju target`
              }
            />
            <Angka
              judul="Perubahan"
              nilai={r.perubahan == null ? "–" : r.perubahan > 0 ? `+${r.perubahan}` : r.perubahan}
              catatan={r.perubahan == null ? "perlu 2 sesi" : "sejak sesi pertama"}
            />
            <Angka judul="Sesi" nilai={r.sesi.length} catatan={`tertinggi ${r.tertinggi} KCPM`} />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="rounded-3xl">
              <CardHeader>
                <CardTitle>KCPM</CardTitle>
                <CardDescription>Kata benar per menit tiap sesi.</CardDescription>
              </CardHeader>
              <CardContent>
                <GrafikRiwayat sesi={r.sesi} ukuran="kcpm" target={target} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Akurasi</CardTitle>
                <CardDescription>Persentase kata dibaca benar tiap sesi.</CardDescription>
              </CardHeader>
              <CardContent>
                <GrafikRiwayat sesi={r.sesi} ukuran="akurasi" />
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-3xl">
            <CardHeader>
              <CardTitle>Lencana</CardTitle>
              <CardDescription>
                Diperoleh dari kemajuan {siswa.nama_panggilan} sendiri, bukan dibandingkan dengan
                teman.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {lencana.map((l) => (
                  <li key={l.kode}>
                    <Lencana kode={l.kode} baru={l.baru} />
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="gap-0 overflow-hidden rounded-3xl pb-0">
            <CardHeader className="pb-4">
              <CardTitle>Semua sesi</CardTitle>
            </CardHeader>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Tanggal</TableHead>
                  <TableHead className="hidden sm:table-cell">Teks</TableHead>
                  <TableHead className="hidden sm:table-cell">Bintang</TableHead>
                  <TableHead className="text-right">KCPM</TableHead>
                  <TableHead className="text-right">Akurasi</TableHead>
                  <TableHead className="w-10 pr-6">
                    <span className="sr-only">Lihat hasil</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {terbaruDulu.map((s) => (
                  <TableRow key={s.id} className="relative">
                    <TableCell className="pl-6 whitespace-nowrap">
                      <Link
                        href={`/sesi/${s.id}/hasil`}
                        className="after:absolute after:inset-0 hover:underline"
                      >
                        {fmtTanggal.format(new Date(s.tanggal))}
                      </Link>
                      <span className="text-muted-foreground block max-w-44 truncate text-xs sm:hidden">
                        {s.judulTeks ?? "Teks sudah dihapus"}
                      </span>
                      <BarisBintang jumlah={bintang.get(s.id)!} className="mt-1 flex sm:hidden" />
                    </TableCell>
                    <TableCell className="text-muted-foreground hidden max-w-48 truncate sm:table-cell">
                      {s.judulTeks ?? "Teks sudah dihapus"}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <BarisBintang jumlah={bintang.get(s.id)!} />
                    </TableCell>
                    <TableCell
                      className={cn(
                        "text-right font-semibold tabular-nums",
                        target != null && s.kcpm < target && "text-target-bawah",
                      )}
                    >
                      {s.kcpm}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {s.akurasi.toLocaleString("id-ID")}%
                    </TableCell>
                    <TableCell className="pr-6">
                      <ChevronRight className="text-muted-foreground size-4" aria-hidden="true" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </>
      )}
    </main>
  );
}

function Angka({
  judul,
  nilai,
  catatan,
}: {
  judul: string;
  nilai: number | string;
  catatan?: string;
}) {
  return (
    <Card className="gap-1 rounded-2xl py-4">
      <CardContent className="space-y-1 px-4">
        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">{judul}</p>
        <p className="font-heading text-ink text-2xl font-extrabold tabular-nums sm:text-3xl">{nilai}</p>
        {catatan && <p className="text-muted-foreground text-xs">{catatan}</p>}
      </CardContent>
    </Card>
  );
}
