import type { Metadata } from "next";
import { BlurText } from "@/components/reactbits/blur-text";
import { ClickSpark } from "@/components/reactbits/click-spark";
import { PilihSesi } from "@/components/sesi/pilih-sesi";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { SesiRingkasLevel } from "@/types/asesmen";
import type { KelasDenganSiswa, TeksRingkas } from "@/types/domain";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata: Metadata = { title: "Mulai asesmen" };

export default async function SesiBaruPage({ searchParams }: { searchParams: Promise<{ kelas?: string; siswa?: string; teks?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();

  if (!supabase) {
    return (
      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <Alert>
          <AlertTitle>Basis data belum dikonfigurasi</AlertTitle>
          <AlertDescription>
            Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local. Untuk
            mencoba sesi membaca tanpa basis data, buka halaman /coba.
          </AlertDescription>
        </Alert>
      </main>
    );
  }

  const [kelasRes, teksRes, sesiRes] = await Promise.all([
    supabase
      .from("kelas")
      .select("id, nama_kelas, jenjang, target_kcpm, is_demo, siswa(id, nama_panggilan, nomor_absen)")
      .order("jenjang")
      .order("nama_kelas")
      .order("nama_panggilan", { referencedTable: "siswa" }),
    supabase
      .from("teks_bacaan")
      .select("id, judul, jenjang, isi, jumlah_kata, dibuat_oleh, created_at")
      .order("jenjang")
      .order("created_at", { ascending: true })
      .order("judul"),
    supabase.from("sesi_asesmen").select("id, tanggal, siswa_id, teks_id, kcpm, akurasi"),
  ]);

  if (kelasRes.error || teksRes.error) {
    throw new Error(kelasRes.error?.message ?? teksRes.error?.message);
  }

  return (
    <ClickSpark>
      <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:py-8">
        <header className="mb-5 space-y-1">
          <h1 className="font-heading text-2xl font-extrabold tracking-[-0.025em] sm:text-3xl">
            <BlurText text="Game Asesmen Membaca" />
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Pilih siswa lalu pantau sejauh mana level bacaannya, bintang, dan poin yang telah diraih.
          </p>
        </header>
        <PilihSesi
          kelas={(kelasRes.data ?? []) as KelasDenganSiswa[]}
          teks={(teksRes.data ?? []) as TeksRingkas[]}
          riwayatSesi={(sesiRes.data ?? []) as SesiRingkasLevel[]}
          awal={{ kelasId: params.kelas, siswaId: params.siswa, teksId: params.teks }}
        />
      </main>
    </ClickSpark>
  );
}
