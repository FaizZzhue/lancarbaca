import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { KatalogTeks } from "@/components/teks/katalog-teks";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import type { TeksRingkas } from "@/types/domain";

export const metadata: Metadata = { title: "Bank Teks" };

export default async function BankTeksPage() {
  const supabase = await createClient();
  let teks: TeksRingkas[] = [];
  if (supabase) {
    const { data, error } = await supabase
      .from("teks_bacaan")
      .select("id, judul, jenjang, isi, jumlah_kata, dibuat_oleh")
      .order("jenjang")
      .order("judul");
    if (error) throw new Error(error.message);
    teks = (data ?? []) as TeksRingkas[];
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">Bank Teks</h1>
        <Button asChild className="h-11 rounded-full px-5">
          <Link href="/teks/baru">
            <Plus className="size-4" aria-hidden="true" /> Tambah cerita
          </Link>
        </Button>
      </div>

      <KatalogTeks semuaTeks={teks} />
    </main>
  );
}
