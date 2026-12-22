import type { Metadata } from "next";
import { CobaClient } from "./coba-client";

export const metadata: Metadata = { title: "Coba sesi membaca" };

export default function CobaPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:py-12">
      <header className="mb-8 space-y-2">
        <p className="text-brand text-sm font-semibold tracking-wide uppercase">Mode coba</p>
        <h1 className="text-3xl font-extrabold sm:text-4xl">Coba sesi membaca 60 detik</h1>
        <p className="text-muted-foreground max-w-2xl">
          Pilih teks, izinkan mikrofon, lalu bacakan teks dengan suara jelas. Hasil mode coba tidak
          disimpan. Gunakan Chrome atau Edge di laptop, Chrome di Android, atau Safari di iPhone.
        </p>
      </header>
      <CobaClient />
    </main>
  );
}
