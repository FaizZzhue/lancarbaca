import { ArrowRight, History } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BarisBintang } from "@/components/gamifikasi/baris-bintang";
import { HasilRingkas } from "@/components/sesi/hasil-ringkas";
import { Button } from "@/components/ui/button";
import { bintangPerSesi } from "@/lib/gamifikasi";
import type { SesiSkor } from "@/types/gamifikasi";
import { skorTersimpan, susunKataTersimpan } from "@/lib/sesi-simpan";
import type { DetailKataBaris } from "@/types/scoring";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Hasil tersimpan" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const fmtTanggal = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

/** Hasil sesi yang sudah tersimpan (baca-saja). RLS memastikan hanya guru pemilik yang melihat. */
export default async function HasilTersimpanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const supabase = await createClient();
  if (!supabase) notFound();

  const { data: sesi } = await supabase
    .from("sesi_asesmen")
    .select(
      `id, tanggal, durasi_detik, kcpm, akurasi, jumlah_benar, jumlah_salah, jumlah_terlewat, teks_id,
       siswa:siswa_id ( id, nama_panggilan, kelas:kelas_id ( id, nama_kelas, target_kcpm ),
         sesi_asesmen ( id, tanggal, kcpm, akurasi ) ),
       teks:teks_id ( judul, isi ),
       detail_kata ( urutan, kata_acuan, kata_terbaca, label, dikoreksi_guru )`,
    )
    .eq("id", id)
    .maybeSingle();
  if (!sesi) notFound();

  const siswa = sesi.siswa as unknown as {
    id: string;
    nama_panggilan: string;
    kelas: { id: string; nama_kelas: string; target_kcpm: number | null };
    sesi_asesmen: SesiSkor[];
  };
  const teks = sesi.teks as unknown as { judul: string; isi: string } | null;
  const alignment = susunKataTersimpan(sesi.detail_kata as DetailKataBaris[], teks?.isi ?? null);
  const skor = skorTersimpan(sesi, alignment.words);

  const bintang = bintangPerSesi(siswa.sesi_asesmen).get(sesi.id);
  const berikutnya = `/sesi/baru?kelas=${siswa.kelas.id}${sesi.teks_id ? `&teks=${sesi.teks_id}` : ""}`;

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8">
      <header className="space-y-1">
        <p className="text-muted-foreground text-sm">
          {siswa.kelas.nama_kelas} · {fmtTanggal.format(new Date(sesi.tanggal))}
        </p>
        <h1 className="font-heading text-2xl font-extrabold sm:text-3xl">
          {siswa.nama_panggilan} · {teks?.judul ?? "Teks sudah dihapus"}
        </h1>
        {bintang && <BarisBintang jumlah={bintang} ukuran="size-6" className="pt-1" />}
      </header>

      <HasilRingkas alignment={alignment} skor={skor} targetKcpm={siswa.kelas.target_kcpm} />

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button asChild variant="outline" className="h-11">
          <Link href={`/siswa/${siswa.id}`}>
            <History /> Lihat riwayat {siswa.nama_panggilan}
          </Link>
        </Button>
        <Button asChild className="h-11 px-6">
          <Link href={berikutnya}>
            Siswa berikutnya <ArrowRight />
          </Link>
        </Button>
      </div>
    </main>
  );
}
