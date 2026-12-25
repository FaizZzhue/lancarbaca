import { ArrowLeft, Pencil, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CariBuku } from "@/components/pojok-baca/cari-buku";
import { FormBuku } from "@/components/pojok-baca/form-buku";
import { HapusBuku } from "@/components/pojok-baca/hapus-buku";
import { Button } from "@/components/ui/button";
import { labelJenjang } from "@/lib/buku";
import { SUMBER_BUKU } from "@/constants/buku";
import { adminBuku, ambilBuku } from "@/lib/koleksi-buku";

export const metadata: Metadata = { title: "Kelola Pojok Baca" };

export default async function KelolaPojokBacaPage() {
  if (!(await adminBuku())) notFound();
  const buku = await ambilBuku();

  return (
    <main className="mx-auto w-full max-w-4xl space-y-8 px-4 py-8">
      <div className="space-y-4">
        <Link
          href="/pojok-baca"
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Pojok Baca
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-heading text-2xl font-bold sm:text-3xl">Kelola Pojok Baca</h1>
          <FormBuku judulDialog="Tambah buku">
            <Button className="h-11">
              <Plus /> Isi manual
            </Button>
          </FormBuku>
        </div>
      </div>

      <section className="space-y-3">
        <div>
          <h2 className="font-heading text-lg font-semibold">Cari buku</h2>
          <p className="text-muted-foreground text-sm">
            Buka dan baca dulu bukunya sebelum ditambahkan. Buku Let&apos;s Read diisi manual.
          </p>
        </div>
        <CariBuku googleAktif={Boolean(process.env.GOOGLE_BOOKS_API_KEY?.trim())} />
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-lg font-semibold">Koleksi ({buku.length} buku)</h2>
        {buku.length > 0 && (
          <ul className="divide-y rounded-xl border">
            {buku.map((b) => (
              <li key={b.id} className="flex items-center gap-3 p-3">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{b.judul}</p>
                  <p className="text-muted-foreground text-sm">
                    {labelJenjang(b.jenjang_min, b.jenjang_maks)} · {SUMBER_BUKU[b.sumber].label}
                  </p>
                </div>
                <FormBuku awal={b} judulDialog="Ubah buku">
                  <Button variant="outline" className="h-10" aria-label={`Ubah ${b.judul}`}>
                    <Pencil />
                  </Button>
                </FormBuku>
                <HapusBuku id={b.id} judul={b.judul} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
