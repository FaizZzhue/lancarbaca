import type { Metadata } from "next";
import { HasilDraftClient } from "./hasil-draft-client";

export const metadata: Metadata = { title: "Hasil membaca" };

export default function HasilDraftPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8">
      <HasilDraftClient />
    </main>
  );
}
