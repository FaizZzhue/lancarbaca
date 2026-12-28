import { KeyRound, School, ShieldCheck, UserRound } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FormEditProfil } from "@/components/profil/form-edit-profil";
import { FormGantiSandi } from "@/components/profil/form-ganti-sandi";
import { BlurText } from "@/components/reactbits/blur-text";
import { ClickSpark } from "@/components/reactbits/click-spark";
import { CountUp } from "@/components/reactbits/count-up";
import { SpotlightCard } from "@/components/reactbits/spotlight-card";
import { CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Profil & Pengaturan" };

export default async function ProfilPage() {
  const supabase = await createClient();
  if (!supabase) redirect("/masuk");

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/masuk");

  const [guruRes, kelasRes, siswaRes] = await Promise.all([
    supabase.from("guru").select("nama, sekolah").eq("id", user.id).maybeSingle(),
    supabase.from("kelas").select("id", { count: "exact", head: true }),
    supabase.from("siswa").select("id", { count: "exact", head: true }),
  ]);

  const nama: string = guruRes.data?.nama ?? user.email?.split("@")[0] ?? "Guru";
  const sekolah: string | null = guruRes.data?.sekolah ?? null;
  const avatarUrl: string | null = typeof user.user_metadata?.avatar_url === "string" ? user.user_metadata.avatar_url : null;
  const jumlahKelas = kelasRes.count ?? 0;
  const jumlahSiswa = siswaRes.count ?? 0;
  const inisial = nama
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0]?.toUpperCase())
    .join("") || "G";

  return (
    <ClickSpark>
      <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:py-8">
        <SpotlightCard
          spotlightColor="rgba(255, 255, 255, 0.14)"
          className="bg-hero-banner rounded-3xl p-6 text-white shadow-sm sm:p-8"
        >
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="font-heading flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/20 text-2xl font-extrabold text-white ring-2 ring-white/40">
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatarUrl} alt={`Foto profil ${nama}`} className="size-full object-cover" />
                ) : (
                  inisial
                )}
              </div>
              <div className="min-w-0">
                <h1 className="font-heading truncate text-2xl font-extrabold tracking-[-0.025em] sm:text-3xl">
                  <BlurText text={nama} />
                </h1>
                <p className="mt-0.5 flex items-center gap-1.5 text-sm text-white/85">
                  <School className="size-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{sekolah ?? "Sekolah belum diisi"}</span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              <div className="rounded-2xl bg-white/15 px-4 py-2.5 text-center backdrop-blur-xs">
                <p className="text-xs text-white/80">Kelas</p>
                <p className="font-heading text-xl font-extrabold tabular-nums">
                  <CountUp to={jumlahKelas} duration={0.7} />
                </p>
              </div>
              <div className="rounded-2xl bg-white/15 px-4 py-2.5 text-center backdrop-blur-xs">
                <p className="text-xs text-white/80">Siswa</p>
                <p className="font-heading text-xl font-extrabold tabular-nums">
                  <CountUp to={jumlahSiswa} duration={0.7} />
                </p>
              </div>
            </div>
          </div>
        </SpotlightCard>

        <div className="grid items-start gap-6 lg:grid-cols-2">
          <SpotlightCard className="bg-card border-border rounded-3xl border py-6 shadow-xs">
            <CardHeader className="px-6">
              <CardTitle className="font-heading flex items-center gap-2 text-lg font-bold">
                <UserRound className="text-brand size-5" aria-hidden="true" />
                Informasi Profil
              </CardTitle>
              <CardDescription>
                Ubah nama tampilan dan nama sekolah yang tercantum pada laporan orang tua.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-6 pt-4">
              <FormEditProfil namaAwal={nama} sekolahAwal={sekolah} email={user.email ?? ""} avatarAwal={avatarUrl} />
            </CardContent>
          </SpotlightCard>

          <SpotlightCard spotlightColor="rgba(217, 119, 32, 0.12)" className="bg-card border-border rounded-3xl border py-6 shadow-xs">
            <CardHeader className="px-6">
              <CardTitle className="font-heading flex items-center gap-2 text-lg font-bold">
                <KeyRound className="text-warm size-5" aria-hidden="true" />
                Keamanan & Kata Sandi
              </CardTitle>
              <CardDescription>
                Gunakan minimal 8 karakter agar akun guru tetap aman.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-6 pt-4">
              <FormGantiSandi />
            </CardContent>
          </SpotlightCard>
        </div>

        <div className="bg-brand-soft/60 border-border flex items-start gap-3 rounded-2xl border p-4 text-sm">
          <ShieldCheck className="text-brand mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p className="text-ink/85 leading-relaxed">
            Data kelas, siswa, dan hasil asesmen hanya dapat diakses oleh akun guru Anda. Tidak ada rekaman suara siswa yang disimpan di server.
          </p>
        </div>
      </main>
    </ClickSpark>
  );
}
