"use client";

import { BarChart3, ChevronRight, LayoutGrid, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { GrafikKcpmKelas } from "@/components/dasbor/grafik-kcpm-kelas";
import { StatistikKelas } from "@/components/dasbor/statistik-kelas";
import { StatusTargetLabel } from "@/components/dasbor/status-target";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import type { BarisSiswa } from "@/types/dasbor";
import type { SesiRingkasGrafik } from "@/types/dasbor";
import { cn } from "@/lib/utils";

type TabDasbor = "ringkasan" | "grafik" | "siswa";

const fmtTanggal = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "Asia/Jakarta" });

interface KontenDasborProps {
  kelasId: string;
  namaKelas: string;
  targetKcpm: number | null;
  catatanTarget: string | null;
  jumlahSiswa: number;
  sudahDinilai: number;
  rerataKcpm: number | null;
  rerataAkurasi: number | null;
  mencapaiTarget: number;
  diBawahTarget: number;
  siswa: BarisSiswa[];
  perluPerhatian: BarisSiswa[];
  sesi: readonly SesiRingkasGrafik[];
  kartuKemajuan: React.ReactNode;
}

/** Membagi isi dasbor ke 3 tab (Ringkasan, Grafik, Daftar Siswa) agar nyaman tanpa scroll panjang di ponsel. */
export function KontenDasbor({
  kelasId,
  namaKelas,
  targetKcpm,
  catatanTarget,
  jumlahSiswa,
  sudahDinilai,
  rerataKcpm,
  rerataAkurasi,
  mencapaiTarget,
  diBawahTarget,
  siswa,
  perluPerhatian,
  sesi,
  kartuKemajuan,
}: KontenDasborProps) {
  const [tab, setTab] = useState<TabDasbor>("ringkasan");

  return (
    <div className="space-y-5">
      <div role="tablist" aria-label="Bagian dashboard" className="bg-card border-border grid grid-cols-3 gap-1 rounded-2xl border p-1 shadow-xs sm:inline-flex">
        {([["ringkasan", "Ringkasan", LayoutGrid], ["grafik", "Grafik & Bintang", BarChart3], ["siswa", `Siswa (${jumlahSiswa})`, Users]] as const).map(([id, label, Ikon]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cn(
              "focus-visible:ring-ring inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold transition-colors outline-none focus-visible:ring-2 sm:px-4 sm:text-sm",
              tab === id ? "bg-brand text-white shadow-xs" : "text-muted-foreground hover:bg-secondary hover:text-ink",
            )}
          >
            <Ikon className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </div>

      {tab === "ringkasan" && (
        <div className="space-y-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-heading text-ink text-lg font-bold">Statistik Kelas {namaKelas}</h2>
              {catatanTarget && <p className="text-muted-foreground text-xs">{catatanTarget}</p>}
            </div>
            <StatistikKelas
              jumlahSiswa={jumlahSiswa}
              sudahDinilai={sudahDinilai}
              rerataKcpm={rerataKcpm}
              rerataAkurasi={rerataAkurasi}
              targetKcpm={targetKcpm}
              mencapaiTarget={mencapaiTarget}
              diBawahTarget={diBawahTarget}
            />
          </div>

          {sudahDinilai === 0 ? (
            <Card className="rounded-3xl border-dashed">
              <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
                <p className="font-heading font-semibold">Belum ada asesmen di kelas ini</p>
                <p className="text-muted-foreground max-w-sm text-sm">
                  {jumlahSiswa === 0 ? "Tambahkan siswa ke kelas ini terlebih dahulu." : "Mulai asesmen untuk melihat grafik KCPM tiap siswa."}
                </p>
                <Button asChild className="rounded-full">
                  <Link href={jumlahSiswa === 0 ? `/kelas/${kelasId}` : `/sesi/baru?kelas=${kelasId}`}>
                    {jumlahSiswa === 0 ? "Tambah siswa" : "Mulai asesmen"}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="rounded-3xl">
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <div>
                  <CardTitle>Perlu perhatian</CardTitle>
                  <CardDescription>
                    {targetKcpm ? "Siswa dengan KCPM terakhir di bawah target kelas." : "Atur target KCPM kelas untuk melihat daftar ini."}
                  </CardDescription>
                </div>
                <Button type="button" variant="ghost" size="sm" className="rounded-full text-xs" onClick={() => setTab("grafik")}>
                  Lihat grafik <ChevronRight className="size-3.5" aria-hidden="true" />
                </Button>
              </CardHeader>
              <CardContent>
                {targetKcpm && perluPerhatian.length === 0 && (
                  <p className="bg-brand-soft/60 text-brand-ink rounded-2xl p-4 text-sm font-medium">
                    Semua siswa yang sudah dinilai sudah mencapai target kelas!
                  </p>
                )}
                {perluPerhatian.length > 0 && targetKcpm && (
                  <ul className="grid gap-2.5 sm:grid-cols-2">
                    {perluPerhatian.map((s) => {
                      const kcpm = s.sesiTerakhir!.kcpm;
                      const persen = Math.min(100, Math.round((kcpm / targetKcpm) * 100));
                      return (
                        <li key={s.id}>
                          <Link href={`/siswa/${s.id}`} className="bg-warm-soft/45 hover:bg-warm-soft/85 block rounded-2xl p-3 transition-colors">
                            <div className="flex items-center justify-between gap-2 text-sm">
                              <span className="font-heading text-ink min-w-0 truncate font-bold">{s.nama_panggilan}</span>
                              <span className="shrink-0 tabular-nums">
                                <span className="text-warm-ink font-bold">{kcpm}</span>
                                <span className="text-muted-foreground text-xs"> / {targetKcpm}</span>
                              </span>
                            </div>
                            <div className="mt-2 flex items-center gap-2">
                              <div className="bg-card h-2 flex-1 overflow-hidden rounded-full">
                                <div className="bg-target-bawah h-full rounded-full" style={{ width: `${persen}%` }} />
                              </div>
                              <ChevronRight className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
                            </div>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {tab === "grafik" && (
        <div className="space-y-5">
          {sudahDinilai === 0 ? (
            <Card className="rounded-3xl border-dashed">
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                Grafik akan muncul setelah minimal satu siswa menyelesaikan asesmen.
              </CardContent>
            </Card>
          ) : (
            <>
              <Card className="rounded-3xl">
                <CardHeader>
                  <CardTitle>Analisis KCPM &amp; Distribusi Kelas</CardTitle>
                  <CardDescription>{sudahDinilai} siswa sudah dinilai. Klik kolom untuk melihat riwayat lengkap.</CardDescription>
                </CardHeader>
                <CardContent>
                  <GrafikKcpmKelas siswa={siswa} sesi={sesi} target={targetKcpm} />
                </CardContent>
              </Card>
              {kartuKemajuan}
            </>
          )}
        </div>
      )}

      {tab === "siswa" && (
        <Card className="gap-0 overflow-hidden rounded-3xl pb-0">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
            <CardTitle>Semua siswa Kelas {namaKelas}</CardTitle>
            <Button asChild variant="outline" size="sm" className="rounded-full">
              <Link href={`/kelas/${kelasId}`}>Kelola siswa</Link>
            </Button>
          </CardHeader>
          {jumlahSiswa === 0 ? (
            <CardContent className="pb-8 text-center text-sm text-muted-foreground">Belum ada siswa di kelas ini.</CardContent>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12 pl-5">No</TableHead>
                  <TableHead>Nama</TableHead>
                  <TableHead className="text-right">KCPM</TableHead>
                  <TableHead className="hidden text-right sm:table-cell">Akurasi</TableHead>
                  <TableHead className="hidden sm:table-cell">Terakhir</TableHead>
                  <TableHead className="hidden md:table-cell">Sesi</TableHead>
                  <TableHead className="pr-5">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {siswa.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="text-muted-foreground pl-5 tabular-nums">{s.nomor_absen ?? "–"}</TableCell>
                    <TableCell><Link href={`/siswa/${s.id}`} className="font-medium hover:underline">{s.nama_panggilan}</Link></TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">{s.sesiTerakhir?.kcpm ?? "–"}</TableCell>
                    <TableCell className="hidden text-right tabular-nums sm:table-cell">{s.sesiTerakhir ? `${s.sesiTerakhir.akurasi.toLocaleString("id-ID")}%` : "–"}</TableCell>
                    <TableCell className="text-muted-foreground hidden sm:table-cell">{s.sesiTerakhir ? fmtTanggal.format(new Date(s.sesiTerakhir.tanggal)) : "–"}</TableCell>
                    <TableCell className="text-muted-foreground hidden tabular-nums md:table-cell">{s.jumlahSesi}</TableCell>
                    <TableCell className="pr-5"><StatusTargetLabel status={s.status} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
      )}
    </div>
  );
}
