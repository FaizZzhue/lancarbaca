"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { HasilRingkas } from "@/components/sesi/hasil-ringkas";
import { Button } from "@/components/ui/button";
import { nilaiSesi, type Koreksi, type LabelKoreksi } from "@/lib/scoring";
import { bacaDraft, type SesiDraft } from "@/lib/sesi-draft";

const URUTAN_KOREKSI: LabelKoreksi[] = ["benar", "salah", "terlewat"];
const tanpaLangganan = () => () => {};

/**
 * Hasil sesi yang belum disimpan. Versi awal (T5.5): menampilkan skor dan koreksi label.
 * Penyimpanan ke server (POST /api/sesi) dan pemilih label menyusul di T7.
 */
export function HasilDraftClient() {
  const draftJson = useSyncExternalStore(
    tanpaLangganan,
    () => JSON.stringify(bacaDraft()),
    () => "null",
  );
  const draft = useMemo(() => JSON.parse(draftJson) as SesiDraft | null, [draftJson]);
  const [koreksi, setKoreksi] = useState<Koreksi[]>([]);

  const dinilai = useMemo(
    () => (draft ? nilaiSesi(draft.isiTeks, draft.transkrip, draft.durasiDetik, koreksi) : null),
    [draft, koreksi],
  );

  if (!draft || !dinilai) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-muted-foreground">Tidak ada hasil sesi yang menunggu disimpan.</p>
        <Button asChild className="h-11">
          <Link href="/sesi/baru">Mulai asesmen</Link>
        </Button>
      </div>
    );
  }

  const ubahLabel = (urutan: number) => {
    const sekarang = dinilai.alignment.words[urutan].label;
    const idx = URUTAN_KOREKSI.indexOf(sekarang as LabelKoreksi);
    const berikut = URUTAN_KOREKSI[(idx + 1) % URUTAN_KOREKSI.length];
    setKoreksi((k) => [...k.filter((x) => x.urutan !== urutan), { urutan, label: berikut }]);
  };

  const lanjut = `/sesi/baru?kelas=${draft.kelasId}&teks=${draft.teksId}`;

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <p className="text-muted-foreground text-sm">Hasil membaca</p>
        <h1 className="text-2xl font-extrabold sm:text-3xl">
          {draft.namaSiswa} · {draft.judulTeks}
        </h1>
      </header>
      <HasilRingkas
        alignment={dinilai.alignment}
        skor={dinilai.skor}
        targetKcpm={draft.targetKcpm}
        onWordClick={ubahLabel}
      />
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" className="h-11" asChild>
          <Link href={lanjut}>Siswa berikutnya</Link>
        </Button>
        <Button className="h-11 px-6" disabled title="Penyimpanan dikerjakan di T7">
          Simpan hasil
        </Button>
      </div>
    </div>
  );
}
