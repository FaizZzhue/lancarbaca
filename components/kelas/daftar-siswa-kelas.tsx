"use client";

import { motion, MotionConfig } from "framer-motion";
import { Mic, Search, Users } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AksiSiswa } from "@/components/kelas/aksi-siswa";
import { Magnet } from "@/components/reactbits/magnet";
import { SpotlightCard } from "@/components/reactbits/spotlight-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { RingkasanSesiSiswa } from "@/types/asesmen";
import type { SiswaRingkas } from "@/types/domain";
import { cn } from "@/lib/utils";

interface DaftarSiswaKelasProps {
  kelasId: string;
  targetKcpm: number | null;
  siswa: SiswaRingkas[];
  sesiPerSiswa: Record<string, RingkasanSesiSiswa>;
}

/** Daftar siswa interaktif dengan pencarian cepat, SpotlightCard, tombol Magnet, dan status KCPM terakhir. */
export function DaftarSiswaKelas({ kelasId, targetKcpm, siswa, sesiPerSiswa }: DaftarSiswaKelasProps) {
  const [cari, setCari] = useState("");

  const tersaring = useMemo(() => {
    const q = cari.trim().toLowerCase();
    if (!q) return siswa;
    return siswa.filter(
      (s) =>
        s.nama_panggilan.toLowerCase().includes(q) ||
        (s.nomor_absen !== null && String(s.nomor_absen).includes(q)),
    );
  }, [siswa, cari]);

  if (siswa.length === 0) {
    return (
      <Card className="rounded-3xl border-dashed">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <div className="bg-brand-soft text-brand-ink flex size-14 items-center justify-center rounded-full">
            <Users className="size-7" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="font-heading text-lg font-bold">Belum ada siswa di kelas ini</h2>
            <p className="text-muted-foreground max-w-sm text-sm">
              Tambahkan nama panggilan siswa pada formulir di samping untuk mulai melakukan asesmen membaca.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <SpotlightCard className="bg-card border-border rounded-3xl border shadow-xs">
        <CardHeader className="border-border relative flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="font-heading text-base font-bold">
            Daftar Siswa ({siswa.length})
          </CardTitle>
          <div className="relative w-full sm:w-56">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden="true" />
            <Input
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Cari siswa atau absen..."
              aria-label="Cari siswa berdasarkan nama panggilan atau nomor absen"
              className="h-9 rounded-full pl-9 text-sm"
            />
          </div>
        </CardHeader>

        {tersaring.length === 0 ? (
          <div className="text-muted-foreground px-5 py-10 text-center text-sm">
            Tidak ada siswa yang cocok dengan pencarian &ldquo;{cari}&rdquo;.
          </div>
        ) : (
          <ul className="relative divide-y">
            {tersaring.map((s, idx) => {
              const skor = sesiPerSiswa[s.id];
              const capai = skor && targetKcpm ? skor.kcpm >= targetKcpm : null;
              return (
                <motion.li
                  key={s.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: Math.min(idx * 0.025, 0.25) }}
                  className="hover:bg-secondary/40 flex flex-wrap items-center gap-3 px-4 py-3 transition-colors sm:flex-nowrap sm:px-5"
                >
                  <span className="bg-brand-soft text-brand-ink flex size-10 shrink-0 items-center justify-center rounded-2xl text-sm font-bold tabular-nums">
                    {s.nomor_absen ?? "–"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link href={`/siswa/${s.id}`} className="font-reading text-ink block truncate text-base font-semibold hover:underline">
                      {s.nama_panggilan}
                    </Link>
                    {skor ? (
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs">
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 font-semibold tabular-nums",
                            capai === true
                              ? "bg-brand-soft text-brand-ink"
                              : capai === false
                                ? "bg-warm-soft text-warm-ink"
                                : "bg-sky-soft text-sky-ink",
                          )}
                        >
                          {skor.kcpm} KCPM · {skor.akurasi}%
                        </span>
                        <span className="text-muted-foreground">{skor.jumlahSesi} sesi</span>
                      </div>
                    ) : (
                      <p className="text-muted-foreground mt-0.5 text-xs">Belum dinilai</p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <Magnet strength={0.14}>
                      <Button asChild size="sm" variant="secondary" className="h-9 rounded-full px-3 text-xs font-semibold">
                        <Link href={`/asesmen?kelas=${kelasId}&siswa=${s.id}`}>
                          <Mic className="size-3.5" aria-hidden="true" /> Nilai
                        </Link>
                      </Button>
                    </Magnet>
                    <AksiSiswa siswa={s} kelasId={kelasId} />
                  </div>
                </motion.li>
              );
            })}
          </ul>
        )}
      </SpotlightCard>
    </MotionConfig>
  );
}
