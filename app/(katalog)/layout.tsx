import AppLayout from "@/app/(app)/layout";
import { LompatKonten } from "@/components/lompat-konten";
import { KepalaSitus } from "@/components/situs/kepala-situs";
import { createClient } from "@/lib/supabase/server";

/** Halaman yang terbuka untuk umum: guru yang sudah masuk tetap melihat menu aplikasi. */
export default async function KatalogLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const masuk = supabase ? Boolean((await supabase.auth.getUser()).data.user) : false;
  if (masuk) return <AppLayout>{children}</AppLayout>;

  return (
    <div className="flex min-h-dvh flex-col">
      <LompatKonten />
      <KepalaSitus masuk={false} />
      <div id="konten" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </div>
    </div>
  );
}
