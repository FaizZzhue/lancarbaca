import { BookOpen, ChevronRight, Download, Mic, Pencil, Presentation, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { GrafikKcpmKelas } from "@/components/dasbor/grafik-kcpm-kelas";
import { StatusTargetLabel } from "@/components/dasbor/status-target";
import { KartuBintangKelas, KartuPalingBerkembang } from "@/components/gamifikasi/kartu-kelas";
import { DialogKelas } from "@/components/kelas/form-kelas";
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

  const sapaan = (
    <h1 className="font-heading text-2xl font-bold sm:text-3xl">
      Halo, {guru?.nama ?? "Bapak/Ibu Guru"}
    </h1>
  );

  if (!daftarKelas?.length) return <Sambutan sapaan={sapaan} />;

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
  const perluPerhatian = r.siswa
    .filter((s) => s.status === "bawah")
    .sort((a, b) => a.sesiTerakhir!.kcpm - b.sesiTerakhir!.kcpm);
  const acuan = TARGET_ACUAN[kelas.jenjang];

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {sapaan}
          <p className="text-muted-foreground mt-1">Pantau kelancaran membaca kelas Anda.</p>
        </div>
        <Button asChild className="h-11">
          <Link href={`/sesi/baru?kelas=${kelas.id}`}>
            <Mic /> Mulai asesmen
          </Link>
        </Button>
      </div>

      {daftarKelas.length > 1 && (
        <nav aria-label="Pilih kelas" className="flex flex-wrap gap-2">
          {daftarKelas.map((k) => (
            <Link
              key={k.id}
              href={`/dasbor?kelas=${k.id}`}
              scroll={false}
              aria-current={k.id === kelas.id ? "page" : undefined}
              className={cn(
                "inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors",
                k.id === kelas.id
                  ? "bg-ink border-ink text-white"
                  : "bg-background text-muted-foreground hover:text-foreground",
              )}
            >
              Kelas {k.nama_kelas}
            </Link>
          ))}
        </nav>
      )}

      <section aria-labelledby="judul-kelas" className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="judul-kelas" className="font-heading text-xl font-bold">
            Kelas {kelas.nama_kelas}
          </h2>
          {kelas.is_demo && <Badge variant="secondary">Data contoh</Badge>}
          <div className="ml-auto flex items-center gap-1">
            {r.jumlahSiswa > 0 && (
              <Button asChild variant="ghost" size="sm">
                <a href={`/api/kelas/${kelas.id}/ekspor`} download>
                  <Download /> Ekspor CSV
                </a>
              </Button>
            )}
            <Button asChild variant="ghost" size="sm">
              <Link href={`/kelas/${kelas.id}`}>
                Kelola kelas <ChevronRight />
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Angka judul="Siswa" nilai={r.jumlahSiswa} />
          <Angka
            judul="Sudah dinilai"
            nilai={r.sudahDinilai}
            catatan={`dari ${r.jumlahSiswa} siswa`}
          />
          <Angka
            judul="Rerata KCPM"
            nilai={r.rerataKcpm ?? "–"}
            catatan={kelas.target_kcpm ? `target ${kelas.target_kcpm}` : "sesi terakhir tiap siswa"}
            utama
          />
          <Angka
            judul="Di bawah target"
            nilai={r.diBawahTarget ?? "–"}
            catatan={kelas.target_kcpm ? "siswa" : "kelas tanpa target"}
            perhatian={(r.diBawahTarget ?? 0) > 0}
          />
        </div>
        {kelas.target_kcpm && (
          <p className="text-muted-foreground text-xs">
            {kelas.target_kcpm === acuan
              ? `Target ${acuan} KCPM untuk kelas ${kelas.jenjang}: acuan awal dari Kusumaningtyas dkk. (2025), bukan norma nasional.`
              : `Target ${kelas.target_kcpm} KCPM ditetapkan guru.`}
          </p>
        )}
      </section>

      {r.sudahDinilai === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="font-heading font-semibold">Belum ada asesmen di kelas ini</p>
            <p className="text-muted-foreground max-w-sm text-sm">
              {r.jumlahSiswa === 0
                ? "Tambahkan siswa ke kelas ini terlebih dahulu."
                : "Mulai asesmen untuk melihat grafik KCPM tiap siswa di sini."}
            </p>
            <Button asChild>
              <Link
                href={r.jumlahSiswa === 0 ? `/kelas/${kelas.id}` : `/sesi/baru?kelas=${kelas.id}`}
              >
                {r.jumlahSiswa === 0 ? "Tambah siswa" : "Mulai asesmen"}
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
          <Card>
            <CardHeader>
              <CardTitle>KCPM terakhir per siswa</CardTitle>
              <CardDescription>
                {r.sudahDinilai} siswa sudah dinilai. Klik batang untuk melihat riwayat.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <GrafikKcpmKelas siswa={r.siswa} target={kelas.target_kcpm} />
            </CardContent>
          </Card>

          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Perlu perhatian</CardTitle>
              <CardDescription>
                {kelas.target_kcpm
                  ? "Siswa dengan KCPM terakhir di bawah target."
                  : "Atur target KCPM kelas untuk melihat daftar ini."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {kelas.target_kcpm && perluPerhatian.length === 0 && (
                <p className="text-muted-foreground text-sm">
                  Semua siswa yang sudah dinilai mencapai target.
                </p>
              )}
              {perluPerhatian.length > 0 && (
                <ul className="-mx-2 space-y-1">
                  {perluPerhatian.map((s) => (
                    <li key={s.id}>
                      <Link
                        href={`/siswa/${s.id}`}
                        className="hover:bg-secondary flex items-center gap-3 rounded-md px-2 py-2"
                      >
                        <span className="min-w-0 flex-1 truncate font-medium">
                          {s.nama_panggilan}
                        </span>
                        <span className="text-sm tabular-nums">
                          <span className="font-semibold">{s.sesiTerakhir!.kcpm}</span>
                          <span className="text-muted-foreground"> / {kelas.target_kcpm}</span>
                        </span>
                        <ChevronRight className="text-muted-foreground size-4" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {r.sudahDinilai > 0 && (
        <section aria-labelledby="judul-kemajuan" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="judul-kemajuan" className="font-heading text-xl font-bold">
              Kemajuan bersama
            </h2>
            <Button asChild variant="outline" className="h-10">
              <Link href={`/kelas/${kelas.id}/papan`}>
                <Presentation /> Papan proyektor
              </Link>
            </Button>
          </div>
          <div className="grid items-start gap-4 md:grid-cols-2">
            <KartuBintangKelas
              bulan={namaBulan()}
              bintang={bintangKelas(sesi ?? [], r.jumlahSiswa, kelas.target_bintang)}
              aksi={
                <DialogKelas
                  key={kelas.id}
                  kelas={kelas}
                  pemicu={
                    <Button variant="ghost" size="sm">
                      <Pencil /> Atur target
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
        <Card className="gap-0 pb-0">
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

function Angka({
  judul,
  nilai,
  catatan,
  utama,
  perhatian,
}: {
  judul: string;
  nilai: number | string;
  catatan?: string;
  utama?: boolean;
  perhatian?: boolean;
}) {
  return (
    <Card className={cn("gap-1 py-4", utama && "border-brand/40 bg-accent/40")}>
      <CardContent className="space-y-1 px-4">
        <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{judul}</p>
        <p
          className={cn(
            "font-heading text-3xl font-extrabold tabular-nums",
            perhatian && "text-target-bawah",
          )}
        >
          {nilai}
        </p>
        {catatan && <p className="text-muted-foreground text-xs">{catatan}</p>}
      </CardContent>
    </Card>
  );
}

/** Dasbor guru baru: langkah awal sebelum ada kelas. */
function Sambutan({ sapaan }: { sapaan: React.ReactNode }) {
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
      judul: "2. Pilih teks bacaan",
      isi: "Pakai teks bawaan per jenjang atau tulis teks sendiri.",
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
      <div>
        {sapaan}
        <p className="text-muted-foreground mt-1">Tiga langkah untuk asesmen pertama Anda.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {langkah.map(({ ikon: Ikon, ...l }) => (
          <Card key={l.href}>
            <CardHeader>
              <Ikon className="text-brand size-6" aria-hidden="true" />
              <CardTitle>{l.judul}</CardTitle>
              <CardDescription>{l.isi}</CardDescription>
            </CardHeader>
            <CardContent className="mt-auto">
              <Button asChild variant={l.utama ? "default" : "outline"} className="w-full">
                <Link href={l.href}>{l.tombol}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}
