import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PilihSesi } from "@/components/sesi/pilih-sesi";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { createClient } from "@/lib/supabase/server";
import type { KelasDenganSiswa, TeksRingkas } from "@/lib/types";

export const metadata: Metadata = { title: "Mulai asesmen" };

export default async function SesiBaruPage({
  searchParams,
}: {
  searchParams: Promise<{ kelas?: string; siswa?: string; teks?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  if (!supabase) {
    return (
      <main className="mx-auto w-full max-w-4xl px-4 py-8">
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

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/masuk?lanjut=/sesi/baru");

  const [kelasRes, teksRes] = await Promise.all([
    supabase
      .from("kelas")
      .select(
        "id, nama_kelas, jenjang, target_kcpm, is_demo, siswa(id, nama_panggilan, nomor_absen)",
      )
      .order("jenjang")
      .order("nama_kelas")
      .order("nomor_absen", { referencedTable: "siswa" }),
    supabase
      .from("teks_bacaan")
      .select("id, judul, jenjang, isi, jumlah_kata, dibuat_oleh")
      .order("jenjang")
      .order("judul"),
  ]);

  if (kelasRes.error || teksRes.error) {
    throw new Error(kelasRes.error?.message ?? teksRes.error?.message);
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8">
      <header className="mb-6 space-y-1">
        <h1 className="text-2xl font-extrabold sm:text-3xl">Mulai asesmen</h1>
        <p className="text-muted-foreground">
          Pilih siswa dan teks bacaan, lalu mulai sesi 60 detik.
        </p>
      </header>
      <PilihSesi
        kelas={(kelasRes.data ?? []) as KelasDenganSiswa[]}
        teks={(teksRes.data ?? []) as TeksRingkas[]}
        awal={{ kelasId: params.kelas, siswaId: params.siswa, teksId: params.teks }}
      />
    </main>
  );
}
