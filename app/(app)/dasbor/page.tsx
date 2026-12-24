import { BookOpen, ChevronRight, Mic, Pencil, Presentation, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { GrafikKcpmKelas } from "@/components/dasbor/grafik-kcpm-kelas";
import { HeroDasbor } from "@/components/dasbor/hero-dasbor";
import { StatistikKelas } from "@/components/dasbor/statistik-kelas";
import { StatusTargetLabel } from "@/components/dasbor/status-target";
import { KartuBintangKelas, KartuPalingBerkembang } from "@/components/gamifikasi/kartu-kelas";
import { DialogKelas } from "@/components/kelas/form-kelas";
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
import { ringkasKelas } from "@/lib/dasbor";
import { bintangKelas, namaBulan, palingBerkembang } from "@/lib/gamifikasi";
import { TARGET_ACUAN } from "@/lib/kelas";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Dasbor" };

const fmtTanggal = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  timeZone: "Asia/Jakarta",
});

export default async function DasborPage({
  searchParams,
}: {
  searchParams: Promise<{ kelas?: string }>;
}) {
  const { kelas: kelasDipilih } = await searchParams;
  const supabase = await createClient();
  if (!supabase) return null;

  const [{ data: guru }, { data: daftarKelas, error }] = await Promise.all([
    supabase.from("guru").select("nama").maybeSingle(),
    supabase
      .from("kelas")
      .select("id, nama_kelas, jenjang, target_kcpm, target_bintang, layar_perayaan, is_demo")
      .order("jenjang")
      .order("nama_kelas"),
  ]);
  if (error) throw new Error(error.message);

  const namaGuru = guru?.nama ?? "Bapak/Ibu Guru";
  if (!daftarKelas?.length) return <Sambutan namaGuru={namaGuru} />;

  const kelas = daftarKelas.find((k) => k.id === kelasDipilih) ?? daftarKelas[0];
  const [{ data: siswa }, { data: sesi }] = await Promise.all([
    supabase
      .from("siswa")
      .select("id, nama_panggilan, nomor_absen")
      .eq("kelas_id", kelas.id)
      .order("nomor_absen", { nullsFirst: false }),
    supabase
      .from("sesi_asesmen")
      .select("id, siswa_id, tanggal, kcpm, akurasi, siswa!inner(kelas_id)")
      .eq("siswa.kelas_id", kelas.id),
  ]);

  const r = ringkasKelas(siswa ?? [], sesi ?? [], kelas.target_kcpm);
  const infoBintang = bintangKelas(sesi ?? [], r.jumlahSiswa, kelas.target_bintang);
  const siswaDinilai = r.siswa.filter((s) => s.sesiTerakhir !== null);
  const rerataAkurasi =
    siswaDinilai.length > 0
      ? Math.round(
          (siswaDinilai.reduce((acc, s) => acc + s.sesiTerakhir!.akurasi, 0) /
            siswaDinilai.length) *
            10,
        ) / 10
      : null;
  const mencapaiTarget = r.siswa.filter((s) => s.status === "capai").length;
  const perluPerhatian = r.siswa
    .filter((s) => s.status === "bawah")
    .sort((a, b) => a.sesiTerakhir!.kcpm - b.sesiTerakhir!.kcpm);
  const acuan = TARGET_ACUAN[kelas.jenjang];

  return (
    <main className="mx-auto w-full max-w-6xl space-y-7 px-4 py-6 sm:py-8">
      {daftarKelas.length > 1 && (
        <nav aria-label="Pilih kelas" className="flex flex-wrap gap-2">
          {daftarKelas.map((k) => (
            <Link
              key={k.id}
              href={`/dasbor?kelas=${k.id}`}
              scroll={false}
              aria-current={k.id === kelas.id ? "page" : undefined}
              className={cn(
                "focus-visible:ring-ring inline-flex h-9 items-center rounded-full border px-4 text-sm font-semibold transition-colors outline-none focus-visible:ring-2",
                k.id === kelas.id
                  ? "bg-brand border-brand text-white"
                  : "bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              Kelas {k.nama_kelas}
            </Link>
          ))}
        </nav>
      )}

      <HeroDasbor
        namaGuru={namaGuru}
        kelas={kelas}
        jumlahSiswa={r.jumlahSiswa}
        sudahDinilai={r.sudahDinilai}
        totalBintangBulan={infoBintang.total}
      />

      <section aria-labelledby="judul-statistik" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="judul-statistik" className="font-heading text-ink text-lg font-bold">
            Statistik Kelas {kelas.nama_kelas}
          </h2>
          {kelas.target_kcpm && (
            <p className="text-muted-foreground text-xs">
              {kelas.target_kcpm === acuan
                ? `Target ${acuan} KCPM (acuan awal Kusumaningtyas dkk., 2025)`
                : `Target ${kelas.target_kcpm} KCPM ditetapkan guru`}
            </p>
          )}
        </div>

        <StatistikKelas
          jumlahSiswa={r.jumlahSiswa}
          sudahDinilai={r.sudahDinilai}
          rerataKcpm={r.rerataKcpm}
          rerataAkurasi={rerataAkurasi}
          targetKcpm={kelas.target_kcpm}
          mencapaiTarget={mencapaiTarget}
          diBawahTarget={r.diBawahTarget ?? 0}
        />
      </section>

      {r.sudahDinilai === 0 ? (
        <Card className="rounded-3xl border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="font-heading font-semibold">Belum ada asesmen di kelas ini</p>
            <p className="text-muted-foreground max-w-sm text-sm">
              {r.jumlahSiswa === 0
                ? "Tambahkan siswa ke kelas ini terlebih dahulu."
                : "Mulai asesmen untuk melihat grafik KCPM tiap siswa di sini."}
            </p>
            <Button asChild className="rounded-full">
              <Link
                href={r.jumlahSiswa === 0 ? `/kelas/${kelas.id}` : `/sesi/baru?kelas=${kelas.id}`}
              >
                {r.jumlahSiswa === 0 ? "Tambah siswa" : "Mulai asesmen"}
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1fr_21rem]">
          <Card className="rounded-3xl">
            <CardHeader>
              <CardTitle>Analisis KCPM &amp; Distribusi Kelas</CardTitle>
              <CardDescription>
                {r.sudahDinilai} siswa sudah dinilai. Klik batang untuk melihat riwayat lengkap.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <GrafikKcpmKelas siswa={r.siswa} sesi={sesi ?? []} target={kelas.target_kcpm} />
            </CardContent>
          </Card>

          <Card className="h-fit rounded-3xl">
            <CardHeader>
              <CardTitle>Perlu perhatian</CardTitle>
              <CardDescription>
                {kelas.target_kcpm
                  ? "Siswa dengan KCPM terakhir di bawah target kelas."
                  : "Atur target KCPM kelas untuk melihat daftar ini."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {kelas.target_kcpm && perluPerhatian.length === 0 && (
                <p className="bg-brand-soft/60 text-brand-ink rounded-2xl p-4 text-sm font-medium">
                  Semua siswa yang sudah dinilai sudah mencapai target kelas!
                </p>
              )}
              {perluPerhatian.length > 0 && kelas.target_kcpm && (
                <ul className="space-y-2.5">
                  {perluPerhatian.map((s) => {
                    const kcpm = s.sesiTerakhir!.kcpm;
                    const persen = Math.min(100, Math.round((kcpm / kelas.target_kcpm!) * 100));
                    return (
                      <li key={s.id}>
                        <Link
                          href={`/siswa/${s.id}`}
                          className="bg-warm-soft/45 hover:bg-warm-soft/85 block rounded-2xl p-3 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2 text-sm">
                            <span className="font-heading text-ink min-w-0 truncate font-bold">
                              {s.nama_panggilan}
                            </span>
                            <span className="shrink-0 tabular-nums">
                              <span className="text-warm-ink font-extrabold">{kcpm}</span>
                              <span className="text-muted-foreground text-xs">
                                {" "}
                                / {kelas.target_kcpm}
                              </span>
                            </span>
                          </div>
                          <div className="mt-2 flex items-center gap-2">
                            <div className="bg-card h-2 flex-1 overflow-hidden rounded-full">
                              <div
                                className="bg-target-bawah h-full rounded-full"
                                style={{ width: `${persen}%` }}
                              />
                            </div>
                            <ChevronRight
                              className="text-muted-foreground size-4 shrink-0"
                              aria-hidden="true"
                            />
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {r.sudahDinilai > 0 && (
        <section aria-labelledby="judul-kemajuan" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="judul-kemajuan" className="font-heading text-ink text-lg font-bold">
              Kemajuan bersama
            </h2>
            <Button asChild variant="outline" className="h-10 rounded-full">
              <Link href={`/kelas/${kelas.id}/papan`}>
                <Presentation className="size-4" aria-hidden="true" /> Papan proyektor
              </Link>
            </Button>
          </div>
          <div className="grid items-start gap-4 md:grid-cols-2">
            <KartuBintangKelas
              bulan={namaBulan()}
              bintang={infoBintang}
              aksi={
                <DialogKelas
                  key={kelas.id}
                  kelas={kelas}
                  pemicu={
                    <Button variant="ghost" size="sm" className="rounded-full">
                      <Pencil className="size-3.5" aria-hidden="true" /> Atur target
                    </Button>
                  }
                />
              }
            />
            <KartuPalingBerkembang siswa={palingBerkembang(siswa ?? [], sesi ?? [])} />
          </div>
        </section>
      )}

      {r.jumlahSiswa > 0 && (
        <Card className="gap-0 overflow-hidden rounded-3xl pb-0">
          <CardHeader className="pb-4">
            <CardTitle>Semua siswa</CardTitle>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12 pl-6">No</TableHead>
                <TableHead>Nama</TableHead>
                <TableHead className="text-right">KCPM</TableHead>
                <TableHead className="hidden text-right sm:table-cell">Akurasi</TableHead>
                <TableHead className="hidden sm:table-cell">Terakhir</TableHead>
                <TableHead className="hidden md:table-cell">Sesi</TableHead>
                <TableHead className="pr-6">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {r.siswa.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="text-muted-foreground pl-6 tabular-nums">
                    {s.nomor_absen ?? "–"}
                  </TableCell>
                  <TableCell>
                    <Link href={`/siswa/${s.id}`} className="font-medium hover:underline">
                      {s.nama_panggilan}
                    </Link>
                  </TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">
                    {s.sesiTerakhir?.kcpm ?? "–"}
                  </TableCell>
                  <TableCell className="hidden text-right tabular-nums sm:table-cell">
                    {s.sesiTerakhir ? `${s.sesiTerakhir.akurasi.toLocaleString("id-ID")}%` : "–"}
                  </TableCell>
                  <TableCell className="text-muted-foreground hidden sm:table-cell">
                    {s.sesiTerakhir ? fmtTanggal.format(new Date(s.sesiTerakhir.tanggal)) : "–"}
                  </TableCell>
                  <TableCell className="text-muted-foreground hidden tabular-nums md:table-cell">
                    {s.jumlahSesi}
                  </TableCell>
                  <TableCell className="pr-6">
                    <StatusTargetLabel status={s.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </main>
  );
}

/** Dasbor guru baru: langkah awal sebelum ada kelas. */
function Sambutan({ namaGuru }: { namaGuru: string }) {
  const langkah = [
    {
      ikon: Users,
      judul: "1. Buat kelas & tambah siswa",
      isi: "Cukup nama panggilan dan nomor absen. Siswa tidak perlu akun.",
      href: "/kelas",
      tombol: "Buat kelas",
      utama: true,
    },
    {
      ikon: BookOpen,
      judul: "2. Pilih cerita bacaan",
      isi: "Pakai cerita bergambar bawaan per jenjang atau tulis teks sendiri.",
      href: "/teks",
      tombol: "Lihat bank teks",
    },
    {
      ikon: Mic,
      judul: "3. Asesmen 1 menit",
      isi: "Siswa membaca nyaring, skor dihitung otomatis, guru memeriksa.",
      href: "/coba",
      tombol: "Coba tanpa menyimpan",
    },
  ];
  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
      <div className="bg-hero-banner rounded-3xl p-6 text-white sm:p-8">
        <h1 className="font-heading text-2xl font-extrabold sm:text-3xl">Halo, {namaGuru}</h1>
        <p className="mt-1 text-white/85">Tiga langkah sederhana untuk asesmen pertama Anda.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {langkah.map(({ ikon: Ikon, ...l }) => (
          <Card key={l.href} className="rounded-3xl">
            <CardHeader>
              <span className="bg-brand-soft text-brand mb-2 inline-flex size-11 items-center justify-center rounded-2xl">
                <Ikon className="size-5" aria-hidden="true" />
              </span>
              <CardTitle>{l.judul}</CardTitle>
              <CardDescription>{l.isi}</CardDescription>
            </CardHeader>
            <CardContent className="mt-auto">
              <Button
                asChild
                variant={l.utama ? "default" : "outline"}
                className="w-full rounded-full"
              >
                <Link href={l.href}>{l.tombol}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}
