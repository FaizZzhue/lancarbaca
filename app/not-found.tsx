import type { Metadata } from "next";
import Link from "next/link";
import { PesanHalaman } from "@/components/pesan-halaman";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Halaman tidak ditemukan" };

export default function TidakDitemukan() {
  return (
    <PesanHalaman
      kode="404"
      judul="Halaman tidak ditemukan"
      isi="Alamatnya mungkin salah ketik atau halamannya sudah dipindahkan."
    >
      <Button asChild className="h-11">
        <Link href="/">Ke beranda</Link>
      </Button>
    </PesanHalaman>
  );
}
