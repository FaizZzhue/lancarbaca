import type { Metadata } from "next";
import { KatalogPojokBaca } from "@/components/pojok-baca/katalog-pojok-baca";
import { ClickSpark } from "@/components/reactbits/click-spark";
import { JENJANG } from "@/constants/kelas";
import { adminBuku, ambilBuku } from "@/lib/koleksi-buku";

export const metadata: Metadata = { title: "Pojok Baca" };

export default async function PojokBacaPage({
  searchParams,
}: {
  searchParams: Promise<{ jenjang?: string; cari?: string | string[] }>;
}) {
  const sp = await searchParams;
  const jenjangAwal = JENJANG.find((j) => String(j) === sp.jenjang) ?? null;
  const cariAwal = (typeof sp.cari === "string" ? sp.cari : "").trim().slice(0, 100);
  const [semua, admin] = await Promise.all([ambilBuku(), adminBuku()]);

  return (
    <ClickSpark>
      <KatalogPojokBaca
        semua={semua}
        admin={admin}
        jenjangAwal={jenjangAwal}
        cariAwal={cariAwal}
      />
    </ClickSpark>
  );
}
