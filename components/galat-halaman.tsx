"use client";

import { RotateCw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { PesanHalaman } from "@/components/pesan-halaman";
import { Button } from "@/components/ui/button";

/** Isi error.tsx: pesan ramah, tombol coba lagi, dan jalan kembali. */
export function GalatHalaman({
  error,
  reset,
  kembali,
}: {
  error: Error & { digest?: string };
  reset: () => void;
  kembali: { href: string; label: string };
}) {
  useEffect(() => console.error(error), [error]);
  return (
    <PesanHalaman
      judul="Halaman gagal dimuat"
      isi="Periksa koneksi internet Anda, lalu coba lagi. Data yang sudah tersimpan tidak berubah."
    >
      <Button onClick={reset} className="h-11">
        <RotateCw /> Coba lagi
      </Button>
      <Button asChild variant="outline" className="h-11">
        <Link href={kembali.href}>{kembali.label}</Link>
      </Button>
    </PesanHalaman>
  );
}
