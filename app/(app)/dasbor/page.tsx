import { BookOpen, Mic, Pencil, Presentation, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { HeroDasbor } from "@/components/dasbor/hero-dasbor";
import { KontenDasbor } from "@/components/dasbor/konten-dasbor";
import { KartuBintangKelas } from "@/components/gamifikasi/kartu-bintang-kelas";
import { KartuPalingBerkembang } from "@/components/gamifikasi/kartu-paling-berkembang";
import { DialogKelas } from "@/components/kelas/form-kelas";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ringkasKelas } from "@/lib/dasbor";
import { bintangKelas, namaBulan, palingBerkembang } from "@/lib/gamifikasi";
import { TARGET_ACUAN } from "@/constants/kelas";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Dasbor" };

export default async function DasborPage({ searchParams }: { searchParams: Promise<{ kelas?: string }> }) {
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
    supabase.from("siswa").select("id, nama_panggilan, nomor_absen").eq("kelas_id", kelas.id).order("nomor_absen", { nullsFirst: false }),
    supabase.from("sesi_asesmen").select("id, siswa_id, tanggal, kcpm, akurasi, siswa!inner(kelas_id)").eq("siswa.kelas_id", kelas.id),
  ]);

  const r = ringkasKelas(siswa ?? [], sesi ?? [], kelas.target_kcpm);
  const infoBintang = bintangKelas(sesi ?? [], r.jumlahSiswa, kelas.target_bintang);
  const siswaDinilai = r.siswa.filter((s) => s.sesiTerakhir !== null);
  const rerataAkurasi =
    siswaDinilai.length > 0
      ? Math.round((siswaDinilai.reduce((acc, s) => acc + s.sesiTerakhir!.akurasi, 0) / siswaDinilai.length) * 10) / 10
      : null;
  const mencapaiTarget = r.siswa.filter((s) => s.status === "capai").length;
  const perluPerhatian = r.siswa.filter((s) => s.status === "bawah").sort((a, b) => a.sesiTerakhir!.kcpm - b.sesiTerakhir!.kcpm);
  const acuan = TARGET_ACUAN[kelas.jenjang];
  const catatanTarget = kelas.target_kcpm
    ? kelas.target_kcpm === acuan
      ? `Target ${acuan} KCPM (acuan awal Kusumaningtyas dkk., 2025)`
      : `Target ${kelas.target_kcpm} KCPM ditetapkan guru`
    : null;

  const kartuKemajuan = (
    <section aria-labelledby="judul-kemajuan" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="judul-kemajuan" className="font-heading text-ink text-lg font-bold">Kemajuan bersama</h2>
        <Button asChild variant="outline" className="h-9 rounded-full">
          <Link href={`/kelas/${kelas.id}/papan`}><Presentation className="size-4" aria-hidden="true" /> Papan proyektor</Link>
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
              pemicu={<Button variant="ghost" size="sm" className="rounded-full"><Pencil className="size-3.5" aria-hidden="true" /> Atur target</Button>}
            />
          }
        />
        <KartuPalingBerkembang siswa={palingBerkembang(siswa ?? [], sesi ?? [])} />
      </div>
    </section>
  );

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:py-8">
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
                k.id === kelas.id ? "bg-brand border-brand text-white" : "bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              Kelas {k.nama_kelas}
            </Link>
          ))}
        </nav>
      )}

      <HeroDasbor namaGuru={namaGuru} kelas={kelas} jumlahSiswa={r.jumlahSiswa} sudahDinilai={r.sudahDinilai} totalBintangBulan={infoBintang.total} />

      <KontenDasbor
        kelasId={kelas.id}
        namaKelas={kelas.nama_kelas}
        targetKcpm={kelas.target_kcpm}
        catatanTarget={catatanTarget}
        jumlahSiswa={r.jumlahSiswa}
        sudahDinilai={r.sudahDinilai}
        rerataKcpm={r.rerataKcpm}
        rerataAkurasi={rerataAkurasi}
        mencapaiTarget={mencapaiTarget}
        diBawahTarget={r.diBawahTarget ?? 0}
        siswa={r.siswa}
        perluPerhatian={perluPerhatian}
        sesi={sesi ?? []}
        kartuKemajuan={kartuKemajuan}
      />
    </main>
  );
}

function Sambutan({ namaGuru }: { namaGuru: string }) {
  const langkah = [
    { ikon: Users, judul: "1. Buat kelas & tambah siswa", isi: "Cukup nama panggilan dan nomor absen. Siswa tidak perlu akun.", href: "/kelas", tombol: "Buat kelas", utama: true },
    { ikon: BookOpen, judul: "2. Pilih cerita bacaan", isi: "Pakai cerita bergambar bawaan per jenjang atau tulis teks sendiri.", href: "/teks", tombol: "Lihat bank teks" },
    { ikon: Mic, judul: "3. Asesmen 1 menit", isi: "Siswa membaca nyaring, skor dihitung otomatis, guru memeriksa.", href: "/coba", tombol: "Coba tanpa menyimpan" },
  ];
  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
      <div className="bg-hero-banner rounded-3xl p-6 text-white sm:p-8">
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">Halo, {namaGuru}</h1>
        <p className="mt-1 text-white/85">Tiga langkah sederhana untuk asesmen pertama Anda.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {langkah.map(({ ikon: Ikon, ...l }) => (
          <Card key={l.href} className="rounded-3xl">
            <CardHeader>
              <span className="bg-brand-soft text-brand mb-2 inline-flex size-11 items-center justify-center rounded-2xl"><Ikon className="size-5" aria-hidden="true" /></span>
              <CardTitle>{l.judul}</CardTitle>
              <CardDescription>{l.isi}</CardDescription>
            </CardHeader>
            <CardContent className="mt-auto">
              <Button asChild variant={l.utama ? "default" : "outline"} className="w-full rounded-full"><Link href={l.href}>{l.tombol}</Link></Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}
