import Link from "next/link";
import { PesanHalaman } from "@/components/pesan-halaman";
import { Button } from "@/components/ui/button";

export default function DataTidakDitemukan() {
  return (
    <PesanHalaman
      kode="404"
      judul="Data tidak ditemukan"
      isi="Data ini mungkin sudah dihapus, atau bukan milik akun Anda."
    >
      <Button asChild className="h-11">
        <Link href="/dasbor">Ke dashboard</Link>
      </Button>
    </PesanHalaman>
  );
}
