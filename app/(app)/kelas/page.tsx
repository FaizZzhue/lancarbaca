import { Plus, Users } from "lucide-react";
import type { Metadata } from "next";
import { DialogKelas } from "@/components/kelas/form-kelas";
import { KartuKelasRingkas, type DataKartuKelas } from "@/components/kelas/kartu-kelas-ringkas";
import { BlurText } from "@/components/reactbits/blur-text";
import { ClickSpark } from "@/components/reactbits/click-spark";
import { CountUp } from "@/components/reactbits/count-up";
import { Magnet } from "@/components/reactbits/magnet";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Kelas" };

export default async function DaftarKelasPage() {
  const supabase = await createClient();
  const [kelasRes, sesiRes] = supabase
    ? await Promise.all([
        supabase
          .from("kelas")
          .select("id, nama_kelas, jenjang, target_kcpm, is_demo, siswa(id)")
          .order("jenjang")
          .order("nama_kelas"),
        supabase.from("sesi_asesmen").select("siswa_id"),
      ])
    : [{ data: [], error: null }, { data: [], error: null }];

  if (kelasRes.error) throw new Error(kelasRes.error.message);

  const dinilaiSet = new Set((sesiRes.data ?? []).map((s) => s.siswa_id as string));
  const daftarKelas: DataKartuKelas[] = (kelasRes.data ?? []).map((k) => {
    const siswaList = (k.siswa as { id: string }[] | null) ?? [];
    return {
      id: k.id,
      nama_kelas: k.nama_kelas,
      jenjang: k.jenjang,
      target_kcpm: k.target_kcpm,
      is_demo: k.is_demo,
      jumlahSiswa: siswaList.length,
      sudahDinilai: siswaList.filter((s) => dinilaiSet.has(s.id)).length,
    };
  });

  const totalSiswa = daftarKelas.reduce((sum, k) => sum + k.jumlahSiswa, 0);
  const totalDinilai = daftarKelas.reduce((sum, k) => sum + k.sudahDinilai, 0);

  const tombolTambah = (
    <Button className="bg-warm hover:bg-warm/90 h-11 rounded-full px-5 font-bold text-white shadow-sm">
      <Plus className="size-4" aria-hidden="true" /> Tambah kelas
    </Button>
  );

  return (
    <ClickSpark>
      <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:py-8">
        <section className="bg-hero-banner relative overflow-hidden rounded-3xl p-6 text-white shadow-sm sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <h1 className="font-heading text-2xl font-extrabold tracking-[-0.025em] sm:text-3xl">
                <BlurText text="Ruang Kelas" />
              </h1>
              <p className="max-w-xl text-sm text-white/90 sm:text-base">
                Kelola rombongan belajar, pantau progres asesmen tiap kelas, dan mulai latihan membaca dalam satu klik.
              </p>
            </div>
            <Magnet strength={0.2}>
              <DialogKelas pemicu={tombolTambah} />
            </Magnet>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-2.5 sm:max-w-lg sm:gap-3">
            <div className="rounded-2xl bg-white/15 px-3.5 py-2.5 backdrop-blur-xs">
              <p className="text-xs text-white/80">Total Kelas</p>
              <p className="font-heading text-xl font-extrabold tabular-nums sm:text-2xl">
                <CountUp to={daftarKelas.length} duration={0.8} />
              </p>
            </div>
            <div className="rounded-2xl bg-white/15 px-3.5 py-2.5 backdrop-blur-xs">
              <p className="text-xs text-white/80">Total Siswa</p>
              <p className="font-heading text-xl font-extrabold tabular-nums sm:text-2xl">
                <CountUp to={totalSiswa} duration={0.9} />
              </p>
            </div>
            <div className="rounded-2xl bg-white/15 px-3.5 py-2.5 backdrop-blur-xs">
              <p className="text-xs text-white/80">Sudah Dinilai</p>
              <p className="font-heading text-xl font-extrabold tabular-nums sm:text-2xl">
                <CountUp to={totalDinilai} duration={1} />
              </p>
            </div>
          </div>
        </section>

        {daftarKelas.length === 0 ? (
          <Card className="rounded-3xl border-dashed">
            <CardContent className="flex flex-col items-center gap-4 py-14 text-center">
              <div className="bg-brand-soft text-brand-ink flex size-16 items-center justify-center rounded-full">
                <Users className="size-8" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 className="font-heading text-xl font-bold">Belum ada kelas</h2>
                <p className="text-muted-foreground max-w-sm text-sm">
                  Buat kelas pertama Anda, lalu tambahkan siswa. Cukup nama panggilan dan nomor absen;
                  siswa tidak perlu akun.
                </p>
              </div>
              <Magnet strength={0.2}>
                <DialogKelas pemicu={tombolTambah} />
              </Magnet>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {daftarKelas.map((k) => (
              <KartuKelasRingkas key={k.id} kelas={k} />
            ))}
          </div>
        )}
      </main>
    </ClickSpark>
  );
}
