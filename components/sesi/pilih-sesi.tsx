"use client";

import { Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PetaLevelAsesmen } from "@/components/sesi/peta-level-asesmen";
import { SesiMembaca, type HasilMembaca } from "@/components/sesi/sesi-membaca";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatLabelKelas, susunLevelBacaanSiswa, urutkanSiswaAbjad } from "@/lib/level-asesmen";
import { simpanDraft } from "@/lib/sesi-draft";
import type { LevelBacaan, SesiRingkasLevel } from "@/types/asesmen";
import type { KelasDenganSiswa, TeksRingkas } from "@/types/domain";

interface PilihSesiProps {
  kelas: KelasDenganSiswa[];
  teks: TeksRingkas[];
  riwayatSesi?: SesiRingkasLevel[];
  awal?: { kelasId?: string; siswaId?: string; teksId?: string };
}

export function PilihSesi({ kelas, teks, riwayatSesi = [], awal }: PilihSesiProps) {
  const router = useRouter();
  const [kelasId, setKelasId] = useState(kelas.find((k) => k.id === awal?.kelasId)?.id ?? kelas[0]?.id ?? "");
  const kelasAktif = kelas.find((k) => k.id === kelasId);

  const daftarSiswa = useMemo(
    () => (kelasAktif ? urutkanSiswaAbjad(kelasAktif.siswa) : []),
    [kelasAktif],
  );

  const [siswaDipilihId, setSiswaDipilihId] = useState<string>(awal?.siswaId ?? "");
  const [teksDipilihId, setTeksDipilihId] = useState<string>(awal?.teksId ?? "");
  const [berjalan, setBerjalan] = useState(false);

  const siswaAktif = useMemo(
    () => daftarSiswa.find((s) => s.id === siswaDipilihId) ?? daftarSiswa[0] ?? null,
    [daftarSiswa, siswaDipilihId],
  );

  const peta = useMemo(
    () =>
      kelasAktif && siswaAktif
        ? susunLevelBacaanSiswa(siswaAktif.id, teks, kelasAktif.jenjang, kelasAktif.target_kcpm, riwayatSesi)
        : null,
    [kelasAktif, siswaAktif, teks, riwayatSesi],
  );

  const levelAktif = useMemo<LevelBacaan | null>(() => {
    if (!peta || peta.levels.length === 0) return null;
    if (teksDipilihId) {
      const cocok = peta.levels.find((l) => l.teks.id === teksDipilihId && !l.terkunci);
      if (cocok) return cocok;
    }
    return peta.levelBerikutnya ?? peta.levels[0];
  }, [peta, teksDipilihId]);

  if (berjalan && kelasAktif && siswaAktif && levelAktif) {
    const selesai = ({ transkrip, durasiDetik }: HasilMembaca) => {
      simpanDraft({
        kelasId: kelasAktif.id,
        siswaId: siswaAktif.id,
        namaSiswa: siswaAktif.nama_panggilan,
        teksId: levelAktif.teks.id,
        judulTeks: levelAktif.teks.judul,
        isiTeks: levelAktif.teks.isi,
        targetKcpm: kelasAktif.target_kcpm,
        transkrip,
        durasiDetik,
        dibuatPada: new Date().toISOString(),
      });
      router.push("/sesi/hasil");
    };
    return (
      <SesiMembaca
        teksId={levelAktif.teks.id}
        jenjang={levelAktif.teks.jenjang}
        judul={levelAktif.teks.judul}
        isi={levelAktif.teks.isi}
        namaSiswa={siswaAktif.nama_panggilan}
        onSelesai={selesai}
        onBatal={() => setBerjalan(false)}
      />
    );
  }

  if (kelas.length === 0) {
    return (
      <Card className="mx-auto max-w-lg rounded-3xl text-center">
        <CardContent className="space-y-4 py-8">
          <Users className="text-muted-foreground mx-auto size-10" aria-hidden="true" />
          <p className="font-heading font-bold">Belum ada kelas</p>
          <p className="text-muted-foreground text-sm">
            Buat kelas dan tambahkan siswa terlebih dahulu sebelum memulai game asesmen.
          </p>
          <Button asChild className="h-11 rounded-full px-6">
            <Link href="/kelas">Kelola kelas</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {kelas.length > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-muted-foreground text-sm font-medium">Pilih kelas:</p>
          <Select
            value={kelasId}
            onValueChange={(id) => {
              setKelasId(id);
              setSiswaDipilihId("");
              setTeksDipilihId("");
            }}
          >
            <SelectTrigger className="bg-card w-56 rounded-full" aria-label="Pilih kelas">
              <SelectValue placeholder="Pilih kelas" />
            </SelectTrigger>
            <SelectContent>
              {kelas.map((k) => (
                <SelectItem key={k.id} value={k.id}>
                  {formatLabelKelas(k.nama_kelas, k.jenjang)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {!kelasAktif || !siswaAktif || !peta || !levelAktif ? (
        <Card className="rounded-3xl border-dashed text-center">
          <CardContent className="space-y-3 py-10">
            <p className="font-heading font-bold">
              {kelasAktif && siswaAktif
                ? `Belum ada teks bacaan untuk Kelas ${kelasAktif.jenjang}`
                : "Kelas ini belum punya siswa atau teks bacaan"}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {kelasAktif && siswaAktif ? (
                <Button asChild className="rounded-full">
                  <Link href="/teks/baru">Tambah cerita Kelas {kelasAktif.jenjang}</Link>
                </Button>
              ) : (
                <Button asChild className="rounded-full">
                  <Link href={kelasAktif ? `/kelas/${kelasAktif.id}` : "/kelas"}>Kelola kelas</Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <PetaLevelAsesmen
          namaKelas={kelasAktif.nama_kelas}
          jenjang={kelasAktif.jenjang}
          daftarSiswa={daftarSiswa}
          siswaAktif={siswaAktif}
          peta={peta}
          levelAktif={levelAktif}
          onPilihSiswa={(id) => {
            setSiswaDipilihId(id);
            setTeksDipilihId("");
          }}
          onPilihLevel={(level) => setTeksDipilihId(level.teks.id)}
          onMulai={() => setBerjalan(true)}
        />
      )}
    </div>
  );
}
