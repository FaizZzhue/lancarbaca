import type { Metadata } from "next";
import { CobaClient } from "./coba-client";

export const metadata: Metadata = { title: "Coba sesi membaca" };

export default function CobaPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:py-12">
      <header className="mb-8 space-y-1.5">
        <p className="text-brand text-sm font-semibold tracking-wide uppercase">Mode coba</p>
        <h1 className="font-heading text-3xl font-extrabold tracking-[-0.025em] sm:text-4xl">
          Coba sesi membaca 60 detik
        </h1>
      </header>
      <CobaClient />
    </main>
  );
}
