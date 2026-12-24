import { redirect } from "next/navigation";
import { DraftMenunggu } from "@/components/app/draft-menunggu";
import { SidebarGuru } from "@/components/app/nav-utama";
import { LompatKonten } from "@/components/lompat-konten";
import { createClient } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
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
    <div className="flex min-h-dvh flex-col md:flex-row">
      <LompatKonten />
      <SidebarGuru profil={profil} />
      <div className="flex min-w-0 flex-1 flex-col">
        <DraftMenunggu />
        <div id="konten" tabIndex={-1} className="flex-1 pb-10 outline-none">
          {children}
        </div>
      </div>
    </div>
  );
}
