import type { Metadata } from "next";
import { KatalogPojokBaca } from "@/components/pojok-baca/katalog-pojok-baca";
import { ClickSpark } from "@/components/reactbits/click-spark";
import { JENJANG } from "@/constants/kelas";
import { adminBuku, ambilBuku } from "@/lib/koleksi-buku";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Pojok Baca" };

export default async function PojokBacaPage({
  searchParams,
}: {
  searchParams: Promise<{ jenjang?: string; cari?: string | string[] }>;
}) {
  const sp = await searchParams;
  const jenjangAwal = JENJANG.find((j) => String(j) === sp.jenjang) ?? null;
  const cariAwal = (typeof sp.cari === "string" ? sp.cari : "").trim().slice(0, 100);
  const supabase = await createClient();
  const [semua, admin, userId] = await Promise.all([
    ambilBuku(),
    adminBuku(),
    supabase ? supabase.auth.getUser().then((r) => r.data.user?.id ?? null) : Promise.resolve(null),
  ]);

  return (
    <ClickSpark>
      <KatalogPojokBaca
        semua={semua}
        admin={admin}
        penggunaId={userId}
        jenjangAwal={jenjangAwal}
        cariAwal={cariAwal}
      />
    </ClickSpark>
  );
}
