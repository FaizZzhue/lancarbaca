import { redirect } from "next/navigation";
import { DraftMenunggu } from "@/components/app/draft-menunggu";
import { MenuAkun } from "@/components/app/menu-akun";
import { NavSidebarGuru } from "@/components/app/nav-sidebar-guru";
import { NavBawahGuru } from "@/components/app/nav-utama";
import { Logo } from "@/components/logo";
import { LompatKonten } from "@/components/lompat-konten";
import { createClient } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  let profil: { nama: string; sekolah: string | null; avatarUrl: string | null } | null = null;
  if (supabase) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/masuk");
    const { data } = await supabase.from("guru").select("nama, sekolah").eq("id", user.id).single();
    const avatarUrl = typeof user.user_metadata?.avatar_url === "string" ? user.user_metadata.avatar_url : null;
    profil = {
      nama: data?.nama ?? user.email?.split("@")[0] ?? "Guru",
      sekolah: data?.sekolah ?? null,
      avatarUrl,
    };
  }

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <LompatKonten />
      <NavSidebarGuru profil={profil} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bg-card/95 border-border sticky top-0 z-30 border-b backdrop-blur md:hidden [body:has([data-membaca])_&]:hidden">
          <div className="mx-auto flex h-15 w-full max-w-6xl items-center justify-between px-4">
            <Logo href="/dasbor" />
            {profil && <MenuAkun {...profil} />}
          </div>
        </header>
        <DraftMenunggu />
        <div id="konten" tabIndex={-1} className="flex-1 pb-24 outline-none md:pb-6">
          {children}
        </div>
      </div>
      <NavBawahGuru />
    </div>
  );
}
