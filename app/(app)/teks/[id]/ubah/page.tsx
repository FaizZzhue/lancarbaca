import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FormTeks } from "@/components/teks/form-teks";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Ubah teks" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function UbahTeksPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const supabase = await createClient();
  if (!supabase) notFound();
  const { data: teks } = await supabase
    .from("teks_bacaan")
    .select("id, judul, jenjang, isi, dibuat_oleh")
    .eq("id", id)
    .maybeSingle();
  // Teks bawaan tidak dapat diubah.
  if (!teks || teks.dibuat_oleh === null) notFound();

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8">
      <Link
        href={`/teks/${teks.id}`}
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Kembali ke teks
      </Link>
      <h1 className="font-heading text-2xl font-bold sm:text-3xl">Ubah teks</h1>
      <p className="text-muted-foreground -mt-4 text-sm">
        Perubahan tidak memengaruhi hasil asesmen yang sudah tersimpan.
      </p>
      <FormTeks teks={teks} />
    </main>
  );
}
