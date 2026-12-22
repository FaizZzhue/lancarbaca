import { redirect } from "next/navigation";
import { DraftMenunggu } from "@/components/app/draft-menunggu";
import { MenuAkun } from "@/components/app/menu-akun";
import { NavAtas, NavBawah } from "@/components/app/nav-utama";
import { Logo } from "@/components/logo";
import { LompatKonten } from "@/components/lompat-konten";
import { createClient } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  // Tanpa Supabase (mis. pratinjau lokal tanpa .env), halaman menampilkan pesan sendiri.
  let profil: { nama: string; sekolah: string | null } | null = null;
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/masuk");
    const { data } = await supabase.from("guru").select("nama, sekolah").eq("id", user.id).single();
    profil = data ?? { nama: user.email?.split("@")[0] ?? "Guru", sekolah: null };
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <LompatKonten />
      <header className="bg-background/95 sticky top-0 z-40 border-b backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-6 px-4">
          <Logo href="/dasbor" />
          <NavAtas />
          <div className="ml-auto">{profil && <MenuAkun {...profil} />}</div>
        </div>
      </header>
      <DraftMenunggu />
      <div id="konten" tabIndex={-1} className="flex-1 pb-20 outline-none md:pb-0">
        {children}
      </div>
      <NavBawah />
    </div>
  );
}
