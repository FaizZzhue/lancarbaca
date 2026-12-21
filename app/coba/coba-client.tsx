"use client";

import { RotateCcw } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { HasilRingkas } from "@/components/sesi/hasil-ringkas";
import { SesiMembaca, type HasilMembaca } from "@/components/sesi/sesi-membaca";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { countWords, nilaiSesi, type Koreksi, type LabelKoreksi } from "@/lib/scoring";
import { TEKS_LATIHAN, type TeksLatihan } from "@/lib/teks-latihan";

const URUTAN_KOREKSI: LabelKoreksi[] = ["benar", "salah", "terlewat"];

export function CobaClient() {
  const [teks, setTeks] = useState<TeksLatihan | null>(null);
  const [hasil, setHasil] = useState<HasilMembaca | null>(null);
  const [koreksi, setKoreksi] = useState<Koreksi[]>([]);

  const dinilai = useMemo(
    () => (teks && hasil ? nilaiSesi(teks.isi, hasil.transkrip, hasil.durasiDetik, koreksi) : null),
    [teks, hasil, koreksi],
  );

  const ulang = () => {
    setHasil(null);
    setKoreksi([]);
  };

  if (!teks) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {TEKS_LATIHAN.map((t) => (
          <Card key={t.kode}>
            <CardHeader>
              <CardTitle>{t.judul.replace("Latihan: ", "")}</CardTitle>
              <CardDescription>
                Kelas {t.jenjang} · {countWords(t.isi)} kata
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="font-reading text-muted-foreground line-clamp-3">{t.isi}</p>
              <Button className="mt-4 h-11 w-full" onClick={() => setTeks(t)}>
                Pilih teks ini
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!hasil || !dinilai) {
    return (
      <SesiMembaca
        key={teks.kode}
        judul={teks.judul}
        isi={teks.isi}
        onSelesai={setHasil}
        onBatal={() => setTeks(null)}
      />
    );
  }

  const ubahLabel = (urutan: number) => {
    const sekarang = dinilai.alignment.words[urutan].label;
    const idx = URUTAN_KOREKSI.indexOf(sekarang as LabelKoreksi);
    const berikut = URUTAN_KOREKSI[(idx + 1) % URUTAN_KOREKSI.length];
    setKoreksi((k) => [...k.filter((x) => x.urutan !== urutan), { urutan, label: berikut }]);
  };

  return (
    <div className="space-y-6">
      <HasilRingkas alignment={dinilai.alignment} skor={dinilai.skor} onWordClick={ubahLabel} />
      <details className="text-muted-foreground text-sm">
        <summary className="cursor-pointer">Lihat transkrip mesin</summary>
        <p className="bg-secondary mt-2 rounded-md p-3">{hasil.transkrip || "(kosong)"}</p>
      </details>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button className="h-11" onClick={ulang}>
          <RotateCcw /> Baca ulang
        </Button>
        <Button
          variant="outline"
          className="h-11"
          onClick={() => {
            ulang();
            setTeks(null);
          }}
        >
          Pilih teks lain
        </Button>
        <Button variant="link" className="h-11 sm:ml-auto" asChild>
          <Link href="/">Kembali ke beranda</Link>
        </Button>
      </div>
    </div>
  );
}
