"use client";

import { Check, ChevronLeft, ChevronRight, ChevronsUpDown, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { SiswaRingkas } from "@/types/domain";
import { cn } from "@/lib/utils";

interface PemilihSiswaLevelProps {
  daftarSiswa: readonly SiswaRingkas[];
  siswaAktif: SiswaRingkas;
  onPilihSiswa: (siswaId: string) => void;
}

/** Pemilih siswa yang tetap ringkas untuk 40+ siswa: combobox pencarian + tombol Sebelumnya/Berikutnya. */
export function PemilihSiswaLevel({ daftarSiswa, siswaAktif, onPilihSiswa }: PemilihSiswaLevelProps) {
  const [buka, setBuka] = useState(false);
  const [cari, setCari] = useState("");

  const indeksAktif = daftarSiswa.findIndex((s) => s.id === siswaAktif.id);
  const sebelumnya = indeksAktif > 0 ? daftarSiswa[indeksAktif - 1] : null;
  const berikutnya = indeksAktif >= 0 && indeksAktif < daftarSiswa.length - 1 ? daftarSiswa[indeksAktif + 1] : null;

  const tersaring = useMemo(() => {
    const q = cari.trim().toLowerCase();
    if (!q) return daftarSiswa;
    return daftarSiswa.filter(
      (s) =>
        s.nama_panggilan.toLowerCase().includes(q) ||
        (s.nomor_absen !== null && String(s.nomor_absen).includes(q)),
    );
  }, [daftarSiswa, cari]);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Popover open={buka} onOpenChange={setBuka}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={buka}
            aria-label="Ganti siswa aktif"
            className="bg-card h-10 min-w-52 justify-between gap-2 rounded-full px-4 text-sm font-semibold"
          >
            <span className="truncate">
              {siswaAktif.nama_panggilan}
              <span className="text-muted-foreground ml-1.5 text-xs font-normal tabular-nums">
                ({indeksAktif + 1}/{daftarSiswa.length})
              </span>
            </span>
            <ChevronsUpDown className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-72 rounded-2xl p-2">
          <div className="relative mb-2">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden="true" />
            <Input
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Cari nama atau nomor absen..."
              aria-label="Cari siswa"
              className="h-9 rounded-full pl-9 text-sm"
            />
          </div>
          <ul className="max-h-60 space-y-0.5 overflow-y-auto pr-0.5">
            {tersaring.length === 0 ? (
              <li className="text-muted-foreground px-3 py-6 text-center text-xs">
                Siswa tidak ditemukan.
              </li>
            ) : (
              tersaring.map((s) => {
                const aktif = s.id === siswaAktif.id;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onPilihSiswa(s.id);
                        setBuka(false);
                        setCari("");
                      }}
                      className={cn(
                        "focus-visible:ring-ring flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors outline-none focus-visible:ring-2",
                        aktif ? "bg-brand-soft text-brand-ink font-semibold" : "text-ink hover:bg-secondary",
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="bg-secondary text-muted-foreground flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums">
                          {s.nomor_absen ?? "–"}
                        </span>
                        <span className="truncate">{s.nama_panggilan}</span>
                      </span>
                      {aktif && <Check className="text-brand size-4 shrink-0" aria-hidden="true" />}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </PopoverContent>
      </Popover>

      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="icon"
          disabled={!sebelumnya}
          onClick={() => sebelumnya && onPilihSiswa(sebelumnya.id)}
          aria-label={sebelumnya ? `Siswa sebelumnya: ${sebelumnya.nama_panggilan}` : "Sudah di siswa pertama"}
          className="size-10 rounded-full"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          disabled={!berikutnya}
          onClick={() => berikutnya && onPilihSiswa(berikutnya.id)}
          aria-label={berikutnya ? `Siswa berikutnya: ${berikutnya.nama_panggilan}` : "Sudah di siswa terakhir"}
          className="size-10 rounded-full"
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
