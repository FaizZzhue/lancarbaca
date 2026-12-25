"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Alignment, LabelKoreksi, Skor } from "@/types/scoring";
import { cn } from "@/lib/utils";
import { KeteranganLabel } from "./keterangan-label";
import { ReadingText } from "./reading-text";

interface HasilRingkasProps {
  alignment: Alignment;
  skor: Skor;
  targetKcpm?: number | null;
  onLabelChange?: (urutan: number, label: LabelKoreksi) => void;
}

const fmtDesimal = (n: number) => n.toLocaleString("id-ID", { maximumFractionDigits: 1 });

/** Ringkasan hasil satu sesi: KCPM, akurasi, teks berwarna, dan daftar kata salah/terlewat. */
export function HasilRingkas({ alignment, skor, targetKcpm, onLabelChange }: HasilRingkasProps) {
  const salah = alignment.words.filter((w) => w.label === "salah");
  const terlewat = alignment.words.filter((w) => w.label === "terlewat");
  const capai = targetKcpm ? skor.kcpm >= targetKcpm : null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Statistik
          judul="KCPM"
          nilai={String(skor.kcpm)}
          catatan={
            targetKcpm
              ? capai
                ? `Mencapai target ${targetKcpm}`
                : `Di bawah target ${targetKcpm}`
              : "kata benar per menit"
          }
          nada={capai === null ? undefined : capai ? "baik" : "perhatian"}
          utama
        />
        <Statistik
          judul="Akurasi"
          nilai={`${fmtDesimal(skor.akurasi)}%`}
          catatan="dari kata yang dibaca"
        />
        <Statistik
          judul="Benar · Salah · Terlewat"
          nilai={`${skor.jumlahBenar} · ${skor.jumlahSalah} · ${skor.jumlahTerlewat}`}
          catatan="jumlah kata"
        />
        <Statistik
          judul="Durasi"
          nilai={`${fmtDesimal(skor.durasiDetik)} dtk`}
          catatan="waktu membaca"
        />
      </div>

      <Card>
        <CardHeader className="gap-2">
          <CardTitle>Teks yang dibaca</CardTitle>
          <KeteranganLabel />
          {onLabelChange && (
            <p className="text-muted-foreground text-sm">
              Mesin bisa salah dengar. Klik kata untuk mengubah penilaiannya; skor ikut diperbarui.
            </p>
          )}
        </CardHeader>
        <CardContent>
          <ReadingText words={alignment.words} ukuran="sedang" onLabelChange={onLabelChange} />
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <DaftarKata
          judul={`Kata salah (${salah.length})`}
          kosong="Tidak ada kata yang salah."
          item={salah.map((w) => ({
            urutan: w.urutan,
            utama: w.tampil,
            tambahan: w.kataTerbaca ? `terdengar “${w.kataTerbaca}”` : undefined,
          }))}
        />
        <DaftarKata
          judul={`Kata terlewat (${terlewat.length})`}
          kosong="Tidak ada kata yang terlewat."
          item={terlewat.map((w) => ({ urutan: w.urutan, utama: w.tampil }))}
        />
      </div>
    </div>
  );
}

function Statistik({
  judul,
  nilai,
  catatan,
  nada,
  utama,
}: {
  judul: string;
  nilai: string;
  catatan?: string;
  nada?: "baik" | "perhatian";
  utama?: boolean;
}) {
  return (
    <Card className={cn("gap-1 rounded-2xl py-4", utama && "border-brand/40 bg-brand-soft/60")}>
      <CardContent className="space-y-1 px-4">
        <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{judul}</p>
        <p
          className={cn(
            "font-heading font-extrabold tabular-nums",
            utama ? "text-4xl" : "text-2xl",
          )}
        >
          {nilai}
        </p>
        {catatan && (
          <p
            className={cn(
              "text-muted-foreground text-xs",
              nada === "baik" && "text-word-benar font-medium",
              nada === "perhatian" && "text-warm-ink font-medium",
            )}
          >
            {catatan}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function DaftarKata({
  judul,
  kosong,
  item,
}: {
  judul: string;
  kosong: string;
  item: { urutan: number; utama: string; tambahan?: string }[];
}) {
  return (
    <Card className="gap-3">
      <CardHeader>
        <CardTitle className="text-base">{judul}</CardTitle>
      </CardHeader>
      <CardContent>
        {item.length === 0 ? (
          <p className="text-muted-foreground text-sm">{kosong}</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {item.map((k) => (
              <li key={k.urutan} className="bg-secondary rounded-md px-2.5 py-1 text-sm">
                <span className="font-reading font-medium">{k.utama}</span>
                {k.tambahan && <span className="text-muted-foreground"> — {k.tambahan}</span>}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
