import { ChevronRight, Plus, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { DialogKelas } from "@/components/kelas/form-kelas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Kelas" };

export default async function DaftarKelasPage() {
  const supabase = await createClient();
  const { data: kelas, error } = supabase
    ? await supabase
        .from("kelas")
        .select("id, nama_kelas, jenjang, target_kcpm, is_demo, siswa(count)")
        .order("jenjang")
        .order("nama_kelas")
    : { data: [], error: null };
  if (error) throw new Error(error.message);

  const tombolTambah = (
    <Button className="h-11">
      <Plus /> Tambah kelas
    </Button>
  );

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold sm:text-3xl">Kelas</h1>
          <p className="text-muted-foreground mt-1">
            Kelola kelas dan daftar siswa yang Anda ajar.
          </p>
        </div>
        {kelas && kelas.length > 0 && <DialogKelas pemicu={tombolTambah} />}
      </div>

      {!kelas || kelas.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <div className="bg-accent text-brand flex size-14 items-center justify-center rounded-full">
              <Users className="size-7" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="font-heading text-lg font-semibold">Belum ada kelas</h2>
              <p className="text-muted-foreground max-w-sm text-sm">
                Buat kelas pertama Anda, lalu tambahkan siswa. Cukup nama panggilan dan nomor absen;
                siswa tidak perlu akun.
              </p>
            </div>
            <DialogKelas pemicu={tombolTambah} />
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {kelas.map((k) => {
            const jumlah = (k.siswa as unknown as { count: number }[])[0]?.count ?? 0;
            return (
              <li key={k.id}>
                <Link
                  href={`/kelas/${k.id}`}
                  className="group bg-card hover:border-brand/40 focus-visible:ring-ring flex items-center gap-4 rounded-xl border p-4 transition-colors outline-none focus-visible:ring-2"
                >
                  <div className="bg-ink font-heading flex size-12 shrink-0 items-center justify-center rounded-lg text-lg font-bold text-white">
                    {k.jenjang}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 truncate font-semibold">
                      {k.nama_kelas}
                      {k.is_demo && <Badge variant="secondary">Data contoh</Badge>}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {jumlah} siswa
                      {k.target_kcpm ? ` · target ${k.target_kcpm} KCPM` : " · tanpa target"}
                    </p>
                  </div>
                  <ChevronRight
                    className="text-muted-foreground size-5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
