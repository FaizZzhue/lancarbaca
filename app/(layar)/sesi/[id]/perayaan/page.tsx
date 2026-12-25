import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { LayarPerayaan } from "@/components/gamifikasi/layar-perayaan";
import { susunPerayaan } from "@/lib/gamifikasi";
import type { SesiSkor } from "@/types/gamifikasi";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Kerja bagus" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Layar perayaan siswa setelah Simpan. RLS memastikan hanya guru pemilik yang membukanya. */
export default async function PerayaanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const supabase = await createClient();
  if (!supabase) notFound();

  const { data: sesi } = await supabase
    .from("sesi_asesmen")
    .select(
      `id, siswa:siswa_id ( nama_panggilan, kelas:kelas_id ( target_kcpm, layar_perayaan ),
       sesi_asesmen ( id, tanggal, kcpm, akurasi ) )`,
    )
    .eq("id", id)
    .maybeSingle();
  if (!sesi) notFound();

  const siswa = sesi.siswa as unknown as {
    nama_panggilan: string;
    kelas: { target_kcpm: number | null; layar_perayaan: boolean };
    sesi_asesmen: SesiSkor[];
  };
  const lanjut = `/sesi/${sesi.id}/hasil`;
  if (!siswa.kelas.layar_perayaan) redirect(lanjut);
  const perayaan = susunPerayaan(
    siswa.nama_panggilan,
    siswa.sesi_asesmen,
    sesi.id,
    siswa.kelas.target_kcpm,
  );
  if (!perayaan) redirect(lanjut);

  return <LayarPerayaan nama={siswa.nama_panggilan} perayaan={perayaan} lanjut={lanjut} />;
}
