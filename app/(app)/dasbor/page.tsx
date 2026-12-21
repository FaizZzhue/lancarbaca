import { BookOpen, Mic, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Dasbor" };

/** Dasbor sementara. Ringkasan dan grafik kelas menyusul di T11. */
export default async function DasborPage() {
  const supabase = await createClient();
  const { data: guru } = supabase
    ? await supabase.from("guru").select("nama").maybeSingle()
    : { data: null };
  const { count: jumlahKelas } = supabase
    ? await supabase.from("kelas").select("id", { count: "exact", head: true })
    : { count: 0 };

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
      <div>
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">
          Halo, {guru?.nama ?? "Bapak/Ibu Guru"}
        </h1>
        <p className="text-muted-foreground mt-1">
          {jumlahKelas
            ? `Anda mengelola ${jumlahKelas} kelas.`
            : "Mulai dengan membuat kelas dan menambahkan siswa."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <Users className="text-brand size-6" aria-hidden="true" />
            <CardTitle>Kelas & siswa</CardTitle>
            <CardDescription>
              Tambah kelas, lalu daftar siswa dengan nama panggilan.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full">
              <Link href="/kelas">Kelola kelas</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <BookOpen className="text-brand size-6" aria-hidden="true" />
            <CardTitle>Bank teks</CardTitle>
            <CardDescription>Pakai teks bawaan atau tulis teks bacaan sendiri.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full">
              <Link href="/teks">Lihat bank teks</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Mic className="text-brand size-6" aria-hidden="true" />
            <CardTitle>Asesmen 1 menit</CardTitle>
            <CardDescription>Siswa membaca nyaring, skor dihitung otomatis.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/sesi/baru">Mulai asesmen</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
