import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { FormTeks } from "@/components/teks/form-teks";

export const metadata: Metadata = { title: "Tulis teks" };

export default function TeksBaruPage() {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8">
      <Link
        href="/teks"
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Bank teks
      </Link>
      <div>
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">Tulis teks sendiri</h1>
        <p className="text-muted-foreground mt-1">
          Teks ini hanya terlihat oleh Anda. Gunakan bahasa yang sesuai untuk jenjang kelasnya.
        </p>
      </div>
      <FormTeks />
    </main>
  );
}
